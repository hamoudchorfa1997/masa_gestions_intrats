import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Sale from "@/models/Sale";
import AutorisationAchat from "@/models/AutorisationAchat";
import BeneficiaireCampain from "@/models/BeneficiaireCampain";
import Campaign from "@/models/Campaign";
import Entrepot from "@/models/Entrepot";
import Product from "@/models/Product";
import Beneficiaire from "@/models/Beneficiaire";
import mongoose from "mongoose";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  await dbConnect();

  switch (req.method) {
    case "GET":
      return handleGet(req, res);
    case "POST":
      return handlePost(req, res);
    default:
      return res.status(405).json({ message: "Method not allowed" });
  }
}

// Get all sales or filter by query params
async function handleGet(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { campaignId, beneficiaireId } = req.query;

    const filter: any = {};
    if (campaignId) {
      // Find autorisation IDs for this campaign
      const autorisations = await AutorisationAchat.find({ campaignId });
      const autorisationIds = autorisations.map((a) => a._id);
      filter.autorisationAchatId = { $in: autorisationIds };
    }

    // First get sales without population
    const sales = await Sale.find(filter).lean().sort({ soldAt: -1 });

    // Manually populate the related data
    const populatedSales = await Promise.all(
      sales.map(async (sale: any) => {
        // Populate autorisationAchatId
        if (sale.autorisationAchatId) {
          const autorisation = await AutorisationAchat.findById(
            sale.autorisationAchatId
          ).lean();
          if (autorisation) {
            // Populate beneficiaire
            if (autorisation.beneficiaireId) {
              const beneficiaire = await Beneficiaire.findById(
                autorisation.beneficiaireId
              )
                .select("nameFr nameAr nni phoneNumber")
                .lean();
              (autorisation as any).beneficiaireId = beneficiaire;
            }
            // Populate campaign
            if (autorisation.campaignId) {
              const campaign = await Campaign.findById(autorisation.campaignId)
                .select("name startDateAt endDateAt")
                .lean();
              (autorisation as any).campaignId = campaign;
            }
            sale.autorisationAchatId = autorisation;
          }
        }

        // Populate entrepotId
        if (sale.entrepotId) {
          const entrepot = await Entrepot.findById(sale.entrepotId)
            .select("name location")
            .lean();
          sale.entrepotId = entrepot;
        }

        // Populate soldProducts productId
        if (sale.soldProducts && Array.isArray(sale.soldProducts)) {
          for (const item of sale.soldProducts) {
            if (item.productId) {
              const product = await Product.findById(item.productId)
                .select("name unit")
                .lean();
              item.productId = product;
            }
          }
        }

        return sale;
      })
    );

    return res.status(200).json({
      success: true,
      data: populatedSales,
    });
  } catch (error) {
    console.error("Error fetching sales:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

// Create a new sale
async function handlePost(req: NextApiRequest, res: NextApiResponse) {
  try {
    const {
      autorisationAchatId,
      beneficiaireCampaignId,
      campaignId,
      soldProducts,
      totalAmount,
      paymentMode,
      paymentProof,
    } = req.body;

    // Validation
    if (
      !autorisationAchatId ||
      !soldProducts ||
      !Array.isArray(soldProducts) ||
      soldProducts.length === 0
    ) {
      return res.status(400).json({
        message: "autorisationAchatId and soldProducts array are required",
      });
    }

    // Verify autorisation exists and is validated
    const autorisation = await AutorisationAchat.findById(autorisationAchatId);
    if (!autorisation) {
      return res.status(404).json({
        message: "Autorisation d'achat not found",
      });
    }

    if (!autorisation.isValidated) {
      return res.status(400).json({
        message: "Autorisation must be validated before creating a sale",
      });
    }

    // Get beneficiary campaign to verify quantities
    const beneficiaireCampaign = await BeneficiaireCampain.findById(
      beneficiaireCampaignId,
    ).populate("productsAllocated.productId");

    if (!beneficiaireCampaign) {
      return res.status(404).json({
        message: "Beneficiary campaign not found",
      });
    }

    // Verify quantities don't exceed allocated amounts
    for (const soldProduct of soldProducts) {
      const allocated = beneficiaireCampaign.productsAllocated.find(
        (p: any) =>
          (p.productId._id || p.productId).toString() ===
          soldProduct.productId.toString(),
      );

      if (!allocated) {
        return res.status(400).json({
          message: `Product ${soldProduct.productId} is not allocated to this beneficiary`,
        });
      }

      if (soldProduct.quantity > allocated.quantity) {
        return res.status(400).json({
          message: `Requested quantity for product ${soldProduct.productId} exceeds allocated amount`,
        });
      }
    }

    // Get campaign to find entrepot (warehouse)
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({
        message: "Campaign not found",
      });
    }

    // TODO: Get the entrepot from campaign or use a default one
    // For now, we'll use a placeholder or the first entrepot
    let entrepotId: mongoose.Types.ObjectId;
    try {
      const Entrepot =
        mongoose.models.Entrepot || (await import("@/models/Entrepot")).default;
      const firstEntrepot = await Entrepot.findOne({});
      if (firstEntrepot) {
        entrepotId = firstEntrepot._id;
      } else {
        // Create a temporary entrepot ID
        entrepotId = new mongoose.Types.ObjectId();
        console.warn("No entrepot found, using temporary ID");
      }
    } catch (error) {
      entrepotId = new mongoose.Types.ObjectId();
      console.warn("Error fetching entrepot:", error);
    }

    // Generate invoice number
    const invoiceNumber = `INV-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`;

    // Create sale with first product (based on schema structure)
    // Note: The Sale model has soldProducts as a single object, not an array
    const sale = await Sale.create({
      invoiceNumber,
      autorisationAchatId,
      entrepotId,
      soldProducts: soldProducts[0], // Schema expects single object, not array
      totalAmount,
      status: "PAID",
      soldAt: new Date(),
      payments: [
        {
          paidAmount: totalAmount,
          paymentMode: paymentMode || "CASH",
          paidAt: new Date(),
          paymentProof: paymentProof || "",
        },
      ],
    });

    // Populate the created sale for response
    const populatedSale = await Sale.findById(sale._id)
      .populate({
        path: "autorisationAchatId",
        populate: [
          { path: "beneficiaireId", select: "nameFr nameAr nni phoneNumber" },
          { path: "campaignId", select: "name startDateAt endDateAt" },
        ],
      })
      .populate("entrepotId", "name location")
      .populate("soldProducts.productId", "name unit");

    return res.status(201).json({
      success: true,
      message: "Sale created successfully",
      data: populatedSale,
    });
  } catch (error) {
    console.error("Error creating sale:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

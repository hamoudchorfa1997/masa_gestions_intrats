import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Sale from "@/models/Sale";
import Stock from "@/models/Stock";
import StockLot from "@/models/StockLot";
import AutorisationAchat from "@/models/AutorisationAchat";
import BeneficiaireCampain from "@/models/BeneficiaireCampain";
import Campaign from "@/models/Campaign";
import Entrepot from "@/models/Entrepot";
import Product from "@/models/Product";
import Beneficiaire from "@/models/Beneficiaire";
import mongoose from "mongoose";
import { allocateLots, decrementLots } from "@/lib/lot-utils";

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
            sale.autorisationAchatId,
          ).lean();
          if (autorisation) {
            // Populate beneficiaire
            if (autorisation.beneficiaireId) {
              const beneficiaire = await Beneficiaire.findById(
                autorisation.beneficiaireId,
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
      }),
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

// Create a new sale with lot-based tracking
async function handlePost(req: NextApiRequest, res: NextApiResponse) {
  const session = await mongoose.startSession();
  let transactionStarted = false;

  try {
    const {
      autorisationAchatId,
      beneficiaireCampaignId,
      campaignId,
      soldProducts,
      totalAmount,
      paymentMode,
      paymentProof,
      entrepotId: requestEntrepotId,
    } = req.body;

    // Validation
    if (
      !autorisationAchatId ||
      !soldProducts ||
      !Array.isArray(soldProducts) ||
      soldProducts.length === 0
    ) {
      session.endSession();
      return res.status(400).json({
        message: "autorisationAchatId and soldProducts array are required",
      });
    }

    session.startTransaction();
    transactionStarted = true;

    // Verify autorisation exists and is validated
    const autorisation = await AutorisationAchat.findById(
      autorisationAchatId,
      null,
      { session },
    );
    if (!autorisation) {
      await session.abortTransaction();
      transactionStarted = false;
      session.endSession();
      return res.status(404).json({
        message: "Autorisation d'achat not found",
      });
    }

    if (!autorisation.isValidated) {
      await session.abortTransaction();
      transactionStarted = false;
      session.endSession();
      return res.status(400).json({
        message: "Autorisation must be validated before creating a sale",
      });
    }

    // Get beneficiary campaign to verify quantities
    const beneficiaireCampaign = await BeneficiaireCampain.findById(
      beneficiaireCampaignId,
      null,
      { session },
    ).populate("productsAllocated.productId");

    if (!beneficiaireCampaign) {
      await session.abortTransaction();
      transactionStarted = false;
      session.endSession();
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
        await session.abortTransaction();
        transactionStarted = false;
        session.endSession();
        return res.status(400).json({
          message: `Product ${soldProduct.productId} is not allocated to this beneficiary`,
        });
      }

      if (soldProduct.quantity > allocated.quantity) {
        await session.abortTransaction();
        transactionStarted = false;
        session.endSession();
        return res.status(400).json({
          message: `Requested quantity for product ${soldProduct.productId} exceeds allocated amount`,
        });
      }
    }

    // Get campaign to find entrepot (warehouse)
    const campaign = await Campaign.findById(campaignId, null, { session });
    if (!campaign) {
      await session.abortTransaction();
      transactionStarted = false;
      session.endSession();
      return res.status(404).json({
        message: "Campaign not found",
      });
    }

    // Get the entrepot - use the one from request, or find one
    let entrepotId: mongoose.Types.ObjectId;
    if (requestEntrepotId) {
      entrepotId = new mongoose.Types.ObjectId(requestEntrepotId);
    } else {
      const firstEntrepot = await Entrepot.findOne({}, null, { session });
      if (firstEntrepot) {
        entrepotId = firstEntrepot._id;
      } else {
        await session.abortTransaction();
        transactionStarted = false;
        session.endSession();
        return res.status(400).json({
          message: "No warehouse (entrepot) found. Please create one first.",
        });
      }
    }

    // Generate invoice number
    const invoiceNumber = `INV-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`;

    // Process each sold product with lot allocation (FIFO)
    const processedProducts = [];

    for (const product of soldProducts) {
      const { productId, quantity, unitPrice, subsidyRate } = product;

      // Allocate lots for this product (FIFO - oldest first)
      const allocatedFromLots = await allocateLots(
        new mongoose.Types.ObjectId(productId),
        entrepotId,
        quantity,
        session,
      );

      console.log(
        `Allocated lots for product ${productId}:`,
        allocatedFromLots,
      );

      // Decrement the allocated lots
      await decrementLots(allocatedFromLots, session);

      // Update aggregate stock
      const stock = await Stock.findOne(
        { entrepotId, productId: new mongoose.Types.ObjectId(productId) },
        null,
        { session },
      );

      if (stock) {
        stock.actualQuantity -= quantity;
        stock.theoreticalQuantity -= quantity;
        stock.lastUpdatedAt = new Date();
        stock.lastRecalculatedAt = new Date();
        await stock.save({ session });
      }

      // Store lot allocations with the sold product
      processedProducts.push({
        productId,
        quantity,
        unitPrice,
        subsidyRate,
        allocatedFromLots, // Track which lots supplied this sale
      });

      // Reduce the beneficiary's allocated quantity for this product
      const productAllocation = beneficiaireCampaign.productsAllocated.find(
        (p: any) =>
          (p.productId._id || p.productId).toString() === productId.toString(),
      );
      if (productAllocation) {
        productAllocation.quantity = Math.max(
          0,
          productAllocation.quantity - quantity,
        );
      }
    }

    // Save the updated beneficiary campaign allocations
    await beneficiaireCampaign.save({ session });

    // Create sale with lot tracking
    const sale = await Sale.create(
      [
        {
          invoiceNumber,
          autorisationAchatId,
          entrepotId,
          soldProducts: processedProducts,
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
        },
      ],
      { session },
    );

    // Populate the created sale for response
    const populatedSale = await Sale.findById(sale[0]._id)
      .populate({
        path: "autorisationAchatId",
        populate: [
          { path: "beneficiaireId", select: "nameFr nameAr nni phoneNumber" },
          { path: "campaignId", select: "name startDateAt endDateAt" },
        ],
      })
      .populate("entrepotId", "name location")
      .populate("soldProducts.productId", "name unit")
      .session(session);

    await session.commitTransaction();
    transactionStarted = false;
    session.endSession();

    return res.status(201).json({
      success: true,
      message: "Sale created successfully with lot tracking",
      data: populatedSale,
    });
  } catch (error: any) {
    console.error("Error creating sale:", error);
    
    // Only abort if transaction was started and not already aborted
    if (transactionStarted) {
      try {
        await session.abortTransaction();
      } catch (abortError) {
        // Transaction might already be aborted, ignore
        console.error("Error aborting transaction:", abortError);
      }
    }
    session.endSession();

    return res.status(500).json({
      message: "Error creating sale",
      error: error.message,
    });
  }
}

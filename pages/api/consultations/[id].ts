import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Consultation from "@/models/Consultation";
import Besoin from "@/models/Besoin";
import Workflow from "@/models/Workflow";
import { WORKFLOW_STATUS } from "@/constants/status";
// Import Campaign and Product models to ensure they're registered before population
import "@/models/Campaign";
import Product from "@/models/Product";
import Fournisseur from "@/models/Fournisseur";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  await dbConnect();

  const { id } = req.query;

  if (!id || typeof id !== "string") {
    return res.status(400).json({ message: "Invalid ID" });
  }

  switch (req.method) {
    case "GET":
      return handleGet(id, res);
    case "PUT":
      return handlePut(id, req, res);
    case "DELETE":
      return handleDelete(id, res);
    default:
      return res.status(405).json({ message: "Method not allowed" });
  }
}

async function handleGet(id: string, res: NextApiResponse) {
  try {
    // First, get the consultation without populate
    const consultation: any = await Consultation.findById(id)
      .populate("invitedFournisseurs")
      .populate("selectedFournisseurId")
      .populate("workflowId")
      .lean();

    if (!consultation) {
      return res.status(404).json({ message: "Consultation non trouvée" });
    }

    // Ensure invitedFournisseurs exists
    if (!consultation.invitedFournisseurs) {
      consultation.invitedFournisseurs = [];
    }

    // Try to populate besoinsId if it exists
    if (consultation.besoinsId) {
      try {
        const besoin = await Besoin.findById(consultation.besoinsId)
          .populate("products.productId")
          .lean();

        if (besoin) {
          consultation.besoinsId = besoin;
        }
      } catch (populateError) {
        console.error("Error populating besoinsId:", populateError);
        // Continue without populate if it fails
      }
    }

    // Try to populate invitedFournisseurs if they exist
    if (
      consultation.invitedFournisseurs &&
      Array.isArray(consultation.invitedFournisseurs) &&
      consultation.invitedFournisseurs.length > 0
    ) {
      try {
        const fournisseurs = await Fournisseur.find({
          _id: { $in: consultation.invitedFournisseurs },
        }).lean();

        if (fournisseurs && fournisseurs.length > 0) {
          consultation.invitedFournisseurs = fournisseurs;
        }
      } catch (populateError) {
        console.error("Error populating invitedFournisseurs:", populateError);
        // Continue without populate if it fails
      }
    }

    // Populate fournisseur details in offers
    if (
      consultation.offers &&
      Array.isArray(consultation.offers) &&
      consultation.offers.length > 0
    ) {
      try {
        const fournisseurIds = consultation.offers
          .map((offer: any) => offer.fournisseurId)
          .filter(Boolean);

        if (fournisseurIds.length > 0) {
          const fournisseurs = await Fournisseur.find({
            _id: { $in: fournisseurIds },
          }).lean();

          // Map fournisseur details to offers
          consultation.offers = consultation.offers.map((offer: any) => {
            const fournisseur = fournisseurs.find(
              (f: any) => f._id.toString() === offer.fournisseurId?.toString(),
            );
            return {
              ...offer,
              fournisseurId: fournisseur || offer.fournisseurId,
            };
          });
        }
      } catch (populateError) {
        console.error(
          "Error populating fournisseurs in offers:",
          populateError,
        );
        // Continue without populate if it fails
      }
    }

    // Populate fournisseur and product details in productOffers
    if (
      consultation.productOffers &&
      Array.isArray(consultation.productOffers) &&
      consultation.productOffers.length > 0
    ) {
      try {
        const fournisseurIds = consultation.productOffers
          .map((offer: any) => offer.fournisseurId)
          .filter(Boolean);
        const productIds = consultation.productOffers
          .map((offer: any) => offer.productId)
          .filter(Boolean);

        const [fournisseurs, products] = await Promise.all([
          fournisseurIds.length > 0
            ? Fournisseur.find({ _id: { $in: fournisseurIds } }).lean()
            : [],
          productIds.length > 0
            ? Product.find({ _id: { $in: productIds } }).lean()
            : [],
        ]);

        // Map fournisseur and product details to productOffers
        consultation.productOffers = consultation.productOffers.map(
          (offer: any) => {
            const fournisseur = fournisseurs.find(
              (f: any) => f._id.toString() === offer.fournisseurId?.toString(),
            );
            const product = products.find(
              (p: any) => p._id.toString() === offer.productId?.toString(),
            );
            return {
              ...offer,
              fournisseurId: fournisseur || offer.fournisseurId,
              productId: product || offer.productId,
            };
          },
        );
      } catch (populateError) {
        console.error("Error populating productOffers:", populateError);
        // Continue without populate if it fails
      }
    }

    // Populate selectedFournisseurId if it exists
    if (consultation.selectedFournisseurId) {
      try {
        const selectedFournisseur = await Fournisseur.findById(
          consultation.selectedFournisseurId,
        ).lean();
        if (selectedFournisseur) {
          consultation.selectedFournisseurId = selectedFournisseur;
        }
      } catch (populateError) {
        console.error("Error populating selectedFournisseurId:", populateError);
      }
    }

    // Populate productAttributions if they exist
    if (
      consultation.productAttributions &&
      Array.isArray(consultation.productAttributions) &&
      consultation.productAttributions.length > 0
    ) {
      try {
        const fournisseurIds = consultation.productAttributions
          .map((attr: any) => attr.fournisseurId)
          .filter(Boolean);
        const productIds = consultation.productAttributions
          .map((attr: any) => attr.productId)
          .filter(Boolean);

        const [fournisseurs, products] = await Promise.all([
          fournisseurIds.length > 0
            ? Fournisseur.find({ _id: { $in: fournisseurIds } }).lean()
            : [],
          productIds.length > 0
            ? Product.find({ _id: { $in: productIds } }).lean()
            : [],
        ]);

        // Map fournisseur and product details to productAttributions
        consultation.productAttributions = consultation.productAttributions.map(
          (attr: any) => {
            const fournisseur = fournisseurs.find(
              (f: any) => f._id.toString() === attr.fournisseurId?.toString(),
            );
            const product = products.find(
              (p: any) => p._id.toString() === attr.productId?.toString(),
            );
            return {
              ...attr,
              fournisseurId: fournisseur || attr.fournisseurId,
              productId: product || attr.productId,
            };
          },
        );
      } catch (populateError) {
        console.error("Error populating productAttributions:", populateError);
      }
    }

    return res.status(200).json(consultation);
  } catch (error) {
    console.error("Error fetching consultation:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

async function handlePut(
  id: string,
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    const { action, ...updateData } = req.body;

    // Get current consultation
    const currentConsultation =
      await Consultation.findById(id).populate("workflowId");
    if (!currentConsultation) {
      return res.status(404).json({ message: "Consultation non trouvée" });
    }

    // Handle workflow status updates based on action or data changes
    if (action === "close") {
      // Close consultation
      if (currentConsultation.workflowId) {
        await Workflow.findByIdAndUpdate(currentConsultation.workflowId, {
          $set: { status: WORKFLOW_STATUS.CONSULTATION_CLOSED },
          $push: {
            workflowHistory: {
              status: WORKFLOW_STATUS.CONSULTATION_CLOSED,
              changedAt: new Date(),
              entityId: id,
              entityType: "Consultation",
            },
          },
        });
      }
    } else if (
      updateData.productOffers &&
      updateData.productOffers.length > 0
    ) {
      // Offers were added - update workflow status to OFFERS_ADDED
      const currentWorkflow = currentConsultation.workflowId as any;
      if (
        currentWorkflow &&
        currentWorkflow.status !== WORKFLOW_STATUS.OFFERS_ADDED &&
        currentWorkflow.status !== WORKFLOW_STATUS.CONSULTATION_CLOSED &&
        currentWorkflow.status !== WORKFLOW_STATUS.OFFERS_SELECTED
      ) {
        await Workflow.findByIdAndUpdate(currentConsultation.workflowId, {
          $set: { status: WORKFLOW_STATUS.OFFERS_ADDED },
          $push: {
            workflowHistory: {
              status: WORKFLOW_STATUS.OFFERS_ADDED,
              changedAt: new Date(),
              entityId: id,
              entityType: "Consultation",
            },
          },
        });
      }
    }

    // Update consultation
    const consultation = await Consultation.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    })
      .populate({
        path: "besoinsId",
        populate: {
          path: "products.productId",
        },
      })
      .populate("invitedFournisseurs")
      .populate("workflowId");

    return res.status(200).json(consultation);
  } catch (error: any) {
    console.error("Error updating consultation:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Données invalides",
        errors: error.errors,
      });
    }

    return res.status(400).json({
      message:
        error.message || "Erreur lors de la mise à jour de la consultation",
    });
  }
}

async function handleDelete(id: string, res: NextApiResponse) {
  try {
    const consultation = await Consultation.findByIdAndDelete(id);

    if (!consultation) {
      return res.status(404).json({ message: "Consultation non trouvée" });
    }

    return res
      .status(200)
      .json({ message: "Consultation supprimée avec succès" });
  } catch (error) {
    console.error("Error deleting consultation:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

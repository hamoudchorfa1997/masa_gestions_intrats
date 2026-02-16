import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Consultation from "@/models/Consultation";
import Workflow from "@/models/Workflow";
import { WORKFLOW_STATUS } from "@/constants/status";

interface ProductAttribution {
  productId: string;
  fournisseurId: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  await dbConnect();

  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const { id } = req.query;
  const { attributions } = req.body as { attributions: ProductAttribution[] };
  console.log("Received attributions:", attributions);
  if (!id || typeof id !== "string") {
    return res.status(400).json({ message: "Invalid consultation ID" });
  }

  if (
    !attributions ||
    !Array.isArray(attributions) ||
    attributions.length === 0
  ) {
    return res
      .status(400)
      .json({ message: "Product attributions are required" });
  }

  try {
    // Find the consultation
    const consultation = await Consultation.findById(id)
      .populate({
        path: "besoinsId",
        populate: {
          path: "products.productId",
        },
      })
      .populate("workflowId");

    if (!consultation) {
      return res.status(404).json({ message: "Consultation non trouvée" });
    }

    // Check if consultation is already attributed via workflow status
    const workflowStatus = (consultation.workflowId as any)?.status;
    if (workflowStatus === WORKFLOW_STATUS.OFFERS_SELECTED) {
      return res.status(400).json({
        message: "Cette consultation est déjà attribuée",
      });
    }

    // Validate that all products have attributions
    const besoinProducts = consultation.besoinsId.products || [];
    if (attributions.length !== besoinProducts.length) {
      return res.status(400).json({
        message: "Tous les produits doivent avoir un fournisseur attribué",
      });
    }

    // Validate that all fournisseurs have submitted offers
    const uniqueFournisseurIds = [
      ...new Set(attributions.map((a) => a.fournisseurId)),
    ];
    for (const fournisseurId of uniqueFournisseurIds) {
      const hasOffer = consultation.productOffers?.some((offer: any) => {
        const offerFournisseurId = offer.fournisseurId?.toString();
        return offerFournisseurId === fournisseurId.toString();
      });

      if (!hasOffer) {
        return res.status(400).json({
          message: `Le fournisseur ${fournisseurId} n'a pas soumis d'offre pour cette consultation`,
        });
      }
    }

    // Validate that each attribution has a corresponding product offer
    for (const attribution of attributions) {
      const hasProductOffer = consultation.productOffers?.some((offer: any) => {
        const offerProductId = offer.productId?.toString();
        const offerFournisseurId = offer.fournisseurId?.toString();
        return (
          offerProductId === attribution.productId.toString() &&
          offerFournisseurId === attribution.fournisseurId.toString()
        );
      });

      if (!hasProductOffer) {
        return res.status(400).json({
          message: `Le fournisseur n'a pas soumis d'offre pour ce produit`,
        });
      }
    }

    // Mark product offers as selected based on attributions
    if (consultation.productOffers) {
      consultation.productOffers = consultation.productOffers.map(
        (offer: any) => {
          const offerObj = offer.toObject ? offer.toObject() : offer;
          const offerProductId = offerObj.productId?.toString();
          const offerFournisseurId = offerObj.fournisseurId?.toString();

          const isSelected = attributions.some(
            (attr) =>
              attr.productId.toString() === offerProductId &&
              attr.fournisseurId.toString() === offerFournisseurId,
          );

          return {
            ...offerObj,
            isSelected,
          };
        },
      );
    }

    // Set product attributions
    consultation.productAttributions = attributions;

    // Update workflow status to OFFERS_SELECTED
    if (consultation.workflowId) {
      await Workflow.findByIdAndUpdate(consultation.workflowId, {
        $set: { status: WORKFLOW_STATUS.OFFERS_SELECTED },
        $push: {
          workflowHistory: {
            status: WORKFLOW_STATUS.OFFERS_SELECTED,
            changedAt: new Date(),
            entityId: id,
            entityType: "Consultation",
          },
        },
      });
    }

    await consultation.save();

    // Populate the response
    const populatedConsultation = await Consultation.findById(id)
      .populate({
        path: "besoinsId",
        populate: {
          path: "products.productId",
        },
      })
      .populate("invitedFournisseurs")
      .populate("productAttributions.fournisseurId")
      .populate("productAttributions.productId")
      .populate("workflowId");

    return res.status(200).json({
      message: "Consultation attribuée avec succès",
      data: populatedConsultation,
    });
  } catch (error) {
    console.error("Error attributing consultation:", error);
    return res.status(500).json({
      message: "Erreur lors de l'attribution de la consultation",
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

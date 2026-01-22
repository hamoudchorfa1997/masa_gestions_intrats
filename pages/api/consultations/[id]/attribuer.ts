import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Consultation from "@/models/Consultation";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  await dbConnect();

  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const { id } = req.query;
  const { fournisseurId } = req.body;

  if (!id || typeof id !== "string") {
    return res.status(400).json({ message: "Invalid consultation ID" });
  }

  if (!fournisseurId) {
    return res.status(400).json({ message: "Fournisseur ID is required" });
  }

  try {
    // Find the consultation
    const consultation = await Consultation.findById(id);

    if (!consultation) {
      return res.status(404).json({ message: "Consultation non trouvée" });
    }

    // Check if consultation is already closed
    if (consultation.status === "CLOSED") {
      return res.status(400).json({
        message: "Cette consultation est déjà attribuée",
      });
    }

    // Check if the fournisseur has an offer
    const offerIndex = consultation.offers.findIndex((offer: any) => {
      const offerFournisseurId = offer.fournisseurId?.toString();
      return offerFournisseurId === fournisseurId.toString();
    });

    if (offerIndex === -1) {
      console.error(
        "Fournisseur not found in offers. Looking for:",
        fournisseurId,
      );
      console.error(
        "Available offers:",
        consultation.offers.map((o: any) => ({
          fournisseurId: o.fournisseurId?.toString(),
        })),
      );
      return res.status(400).json({
        message:
          "Ce fournisseur n'a pas soumis d'offre pour cette consultation",
      });
    }

    // Update the consultation:
    // 1. Mark the selected offer as selected
    // 2. Mark all other offers as not selected
    // 3. Change status to CLOSED
    // 4. Set selectedFournisseurId
    consultation.offers = consultation.offers.map(
      (offer: any, index: number) => {
        const offerObj = offer.toObject ? offer.toObject() : offer;
        return {
          fournisseurId: offerObj.fournisseurId,
          isSelected: index === offerIndex,
        };
      },
    );

    consultation.status = "CLOSED";
    consultation.selectedFournisseurId = fournisseurId;

    await consultation.save();

    // Populate the response
    const populatedConsultation = await Consultation.findById(id)
      .populate({
        path: "besoinsId",
        populate: {
          path: "campaignId",
        },
      })
      .populate("invitedFournisseurs")
      .populate("selectedFournisseurId");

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

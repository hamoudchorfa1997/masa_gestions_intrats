import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Consultation from "@/models/Consultation";
import Besoin from "@/models/Besoin";
// Import Campaign and Product models to ensure they're registered before population
import "@/models/Campaign";
import "@/models/Product";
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
    console.log("Fetching consultation with id:", id);

    // First, get the consultation without populate
    const consultation: any = await Consultation.findById(id)
      .populate("besoinsId.products")
      .populate("invitedFournisseurs")
      .populate("selectedFournisseurId")

      .lean();

    if (!consultation) {
      console.log("Consultation not found");
      return res.status(404).json({ message: "Consultation non trouvée" });
    }

    console.log("Consultation found:", consultation);

    // Ensure invitedFournisseurs exists
    if (!consultation.invitedFournisseurs) {
      consultation.invitedFournisseurs = [];
    }

    // Try to populate besoinsId if it exists
    if (consultation.besoinsId) {
      try {
        console.log("Populating besoinsId:", consultation.besoinsId);
        const besoin = await Besoin.findById(consultation.besoinsId)
          .populate("campaignId")
          .populate("products.productId")
          .lean();

        if (besoin) {
          console.log("Besoin found and populated");
          consultation.besoinsId = besoin;
        } else {
          console.log("Besoin not found");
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
        console.log("Populating invitedFournisseurs");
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
        console.log("Populating fournisseurs in offers");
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

    console.log("Returning consultation");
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
    const consultation = await Consultation.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate({
        path: "besoinsId",
        populate: {
          path: "campaignId",
        },
      })
      .populate("invitedFournisseurs");

    if (!consultation) {
      return res.status(404).json({ message: "Consultation non trouvée" });
    }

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

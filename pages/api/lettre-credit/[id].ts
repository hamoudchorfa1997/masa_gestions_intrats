import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import LetterOfCredit from "@/models/LetterOfCredit";
import Convention from "@/models/Convention";
import Consultation from "@/models/Consultation";
import Fournisseur from "@/models/Fournisseur";
import Besoin from "@/models/Besoin";
import Campaign from "@/models/Campaign";
import Product from "@/models/Product";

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
    console.log("Fetching lettre de crédit with id:", id);

    // Get the lettre de crédit without populate first
    const lettreCredit: any = await LetterOfCredit.findById(id).lean();

    if (!lettreCredit) {
      console.log("Lettre de crédit not found");
      return res.status(404).json({ message: "Lettre de crédit non trouvée" });
    }

    console.log("Lettre de crédit found:", lettreCredit);

    // Try to populate conventionId if it exists
    if (lettreCredit.conventionId) {
      try {
        console.log("Populating conventionId:", lettreCredit.conventionId);
        const convention = await Convention.findById(lettreCredit.conventionId)
          .populate("fournisseurId")
          .lean();

        if (convention) {
          console.log("Convention found, now populating consultation");
          // Populate the consultation and its relationships
          const consultation = await Consultation.findById(
            (convention as any).consultationId,
          )
            .populate({
              path: "besoinsId",
              populate: [
                { path: "campaignId" },
                { path: "products.productId" },
              ],
            })
            .lean();

          if (consultation) {
            (convention as any).consultationId = consultation;
          }

          lettreCredit.conventionId = convention;
          console.log("Convention and consultation populated");
        } else {
          console.log("Convention not found");
        }
      } catch (populateError) {
        console.error("Error populating conventionId:", populateError);
        // Continue without populate if it fails
      }
    }

    // Try to populate chargedQuantity products if they exist
    if (
      lettreCredit.chargedQuantity &&
      Array.isArray(lettreCredit.chargedQuantity)
    ) {
      try {
        console.log("Populating chargedQuantity products");
        for (let i = 0; i < lettreCredit.chargedQuantity.length; i++) {
          const item = lettreCredit.chargedQuantity[i];
          if (item.productId) {
            const product = await Product.findById(item.productId).lean();
            if (product) {
              lettreCredit.chargedQuantity[i].productId = product;
            }
          }
        }
      } catch (populateError) {
        console.error(
          "Error populating chargedQuantity products:",
          populateError,
        );
        // Continue without populate if it fails
      }
    }

    console.log("Returning lettre de crédit");
    return res.status(200).json(lettreCredit);
  } catch (error) {
    console.error("Error fetching lettre de crédit:", error);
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
    const lettreCredit = await LetterOfCredit.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate({
        path: "conventionId",
        populate: [
          { path: "fournisseurId" },
          {
            path: "consultationId",
            populate: {
              path: "besoinsId",
              populate: { path: "campaignId" },
            },
          },
        ],
      })
      .populate("chargedQuantity.productId");

    if (!lettreCredit) {
      return res.status(404).json({ message: "Lettre de crédit non trouvée" });
    }

    return res.status(200).json(lettreCredit);
  } catch (error: any) {
    console.error("Error updating lettre de crédit:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Données invalides",
        errors: error.errors,
      });
    }

    return res.status(400).json({
      message:
        error.message || "Erreur lors de la mise à jour de la lettre de crédit",
    });
  }
}

async function handleDelete(id: string, res: NextApiResponse) {
  try {
    const lettreCredit = await LetterOfCredit.findByIdAndDelete(id);

    if (!lettreCredit) {
      return res.status(404).json({ message: "Lettre de crédit non trouvée" });
    }

    return res
      .status(200)
      .json({ message: "Lettre de crédit supprimée avec succès" });
  } catch (error) {
    console.error("Error deleting lettre de crédit:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

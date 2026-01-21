import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Besoin from "@/models/Besoin";
import Product from "@/models/Product";
import Campaign from "@/models/Campaign";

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
    const besoins = await Besoin.findById(id)
      .populate("campaignId")
      .populate("products.productId")
      .lean();

    if (!besoin) {
      console.log("Besoin not found");
      return res.status(404).json({ message: "Besoin non trouvé" });
    }

    console.log("Besoin found successfully");
    return res.status(200).json(besoin);
  } catch (error) {
    console.error("Error fetching besoin:", error);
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
    const existingBesoin = await Besoin.findById(id);

    if (!existingBesoin) {
      return res.status(404).json({ message: "Besoin non trouvé" });
    }

    // Blocage métier
    if (existingBesoin.status === "CAAM_SENT") {
      return res.status(403).json({
        message:
          "Ce besoin a été envoyé à la CAAM et ne peut plus être modifié",
      });
    }
    const besoin = await Besoin.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate("campaignId")
      .populate("products.productId")
      .lean();

    if (!besoin) {
      return res.status(404).json({ message: "Besoin non trouvé" });
    }

    return res.status(200).json(besoin);
  } catch (error: any) {
    console.error("Error updating besoin:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        message: "Un besoin avec ce numéro existe déjà",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Données invalides",
        errors: error.errors,
      });
    }

    return res.status(400).json({
      message: error.message || "Erreur lors de la mise à jour",
    });
  }
}

async function handleDelete(id: string, res: NextApiResponse) {
  try {
    const besoin = await Besoin.findByIdAndDelete(id);

    if (!besoin) {
      return res.status(404).json({ message: "Besoin non trouvé" });
    }

    return res.status(200).json({
      message: "Besoin supprimé avec succès",
    });
  } catch (error) {
    console.error("Error deleting besoin:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

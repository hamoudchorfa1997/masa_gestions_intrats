import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Reception from "@/models/Reception";
import Product from "@/models/Product";
import LetterOfCredit from "@/models/LetterOfCredit";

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
    const reception = await Reception.findById(id)
      .populate("letterOfCreditId")
      .populate("receivedProducts.productId")
      .lean();

    if (!reception) {
      console.log("Reception not found");
      return res.status(404).json({ message: "Réception non trouvée" });
    }

    console.log("Reception found successfully");
    return res.status(200).json(reception);
  } catch (error) {
    console.error("Error fetching reception:", error);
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
    const existingReception = await Reception.findById(id);

    if (!existingReception) {
      return res.status(404).json({ message: "Réception non trouvée" });
    }

    const reception = await Reception.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate("letterOfCreditId")
      .populate("receivedProducts.productId")
      .lean();

    if (!reception) {
      return res.status(404).json({ message: "Réception non trouvée" });
    }

    return res.status(200).json(reception);
  } catch (error: any) {
    console.error("Error updating reception:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        message: "Une réception avec cette référence existe déjà",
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
    const reception = await Reception.findByIdAndDelete(id);

    if (!reception) {
      return res.status(404).json({ message: "Réception non trouvée" });
    }

    return res.status(200).json({
      message: "Réception supprimée avec succès",
    });
  } catch (error) {
    console.error("Error deleting reception:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

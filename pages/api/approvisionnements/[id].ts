import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Approvisionnement from "@/models/Approvisionnement";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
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
    const approvisionnement = await Approvisionnement.findById(id);

    if (!approvisionnement) {
      return res.status(404).json({ message: "Approvisionnement non trouvé" });
    }

    return res.status(200).json(approvisionnement);
  } catch (error) {
    console.error("Error fetching approvisionnement:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

async function handlePut(
  id: string,
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    const approvisionnement = await Approvisionnement.findByIdAndUpdate(
      id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!approvisionnement) {
      return res.status(404).json({ message: "Approvisionnement non trouvé" });
    }

    return res.status(200).json(approvisionnement);
  } catch (error: any) {
    console.error("Error updating approvisionnement:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        message: "Un approvisionnement avec ce numéro existe déjà",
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
    const approvisionnement = await Approvisionnement.findByIdAndDelete(id);

    if (!approvisionnement) {
      return res.status(404).json({ message: "Approvisionnement non trouvé" });
    }

    return res.status(200).json({
      message: "Approvisionnement supprimé avec succès",
    });
  } catch (error) {
    console.error("Error deleting approvisionnement:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

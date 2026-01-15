import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Fournisseur from "@/models/Fournisseur";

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
    const fournisseur = await Fournisseur.findById(id);

    if (!fournisseur) {
      return res.status(404).json({ message: "Fournisseur non trouvé" });
    }

    return res.status(200).json(fournisseur);
  } catch (error) {
    console.error("Error fetching fournisseur:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

async function handlePut(
  id: string,
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    const fournisseur = await Fournisseur.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!fournisseur) {
      return res.status(404).json({ message: "Fournisseur non trouvé" });
    }

    return res.status(200).json(fournisseur);
  } catch (error: any) {
    console.error("Error updating fournisseur:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        message: "Un fournisseur avec ce nom existe déjà",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Données invalides",
        errors: error.errors,
      });
    }

    return res.status(400).json({
      message: error.message || "Erreur lors de la mise à jour du fournisseur",
    });
  }
}

async function handleDelete(id: string, res: NextApiResponse) {
  try {
    const fournisseur = await Fournisseur.findByIdAndDelete(id);

    if (!fournisseur) {
      return res.status(404).json({ message: "Fournisseur non trouvé" });
    }

    return res
      .status(200)
      .json({ message: "Fournisseur supprimé avec succès" });
  } catch (error) {
    console.error("Error deleting fournisseur:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

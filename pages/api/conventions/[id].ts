import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Convention from "@/models/Convention";
import Consultation from "@/models/Consultation";
import Fournisseur from "@/models/Fournisseur";
import { CONSULTATION_STATUS } from "@/constants/status";

// Ensure models are registered for populate
Fournisseur;
Consultation;

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  await dbConnect();

  const { id } = req.query;

  if (!id || typeof id !== "string") {
    return res.status(400).json({ message: "ID de convention invalide" });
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
    const convention = await Convention.findById(id)
      .populate("consultationId")
      .populate("fournisseurId")
      .populate("createdBy", "name email");

    if (!convention) {
      return res.status(404).json({ message: "Convention non trouvée" });
    }

    return res.status(200).json({ data: convention });
  } catch (error) {
    console.error("Error fetching convention:", error);
    return res.status(500).json({
      message: "Erreur lors de la récupération de la convention",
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
    const { documentChecklist, documentFiles, notes, incoterms, montantTotal } =
      req.body;

    const convention = await Convention.findById(id);
    if (!convention) {
      return res.status(404).json({ message: "Convention non trouvée" });
    }

    // Update fields
    if (documentChecklist) {
      convention.documentChecklist = {
        ...convention.documentChecklist,
        ...documentChecklist,
      };
    }
    if (documentFiles) {
      convention.documentFiles = {
        ...convention.documentFiles,
        ...documentFiles,
      };
    }
    if (notes !== undefined) convention.notes = notes;
    if (incoterms !== undefined) convention.incoterms = incoterms;
    if (montantTotal !== undefined) convention.montantTotal = montantTotal;

    await convention.save();

    // Check if all documents are complete and update consultation status
    const checklist = convention.documentChecklist;
    if (
      checklist.conventionSignee &&
      checklist.marcheSignee &&
      checklist.facture &&
      checklist.justificatifFinancement
    ) {
      // Update consultation status to DOSSIER_COMPLET
      await Consultation.findByIdAndUpdate(convention.consultationId, {
        status: CONSULTATION_STATUS.DOSSIER_COMPLET,
      });
    }

    const populatedConvention = await Convention.findById(id)
      .populate("consultationId")
      .populate("fournisseurId")
      .populate("createdBy", "name email");

    return res.status(200).json({
      message: "Convention mise à jour avec succès",
      data: populatedConvention,
    });
  } catch (error) {
    console.error("Error updating convention:", error);
    return res.status(500).json({
      message: "Erreur lors de la mise à jour de la convention",
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

async function handleDelete(id: string, res: NextApiResponse) {
  try {
    const convention = await Convention.findByIdAndDelete(id);

    if (!convention) {
      return res.status(404).json({ message: "Convention non trouvée" });
    }

    return res.status(200).json({ message: "Convention supprimée avec succès" });
  } catch (error) {
    console.error("Error deleting convention:", error);
    return res.status(500).json({
      message: "Erreur lors de la suppression de la convention",
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

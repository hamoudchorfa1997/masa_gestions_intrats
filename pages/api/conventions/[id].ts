import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Convention from "@/models/Convention";
import Consultation from "@/models/Consultation";
import Fournisseur from "@/models/Fournisseur";
import Besoin from "@/models/Besoin";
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
    default:
      return res.status(405).json({ message: "Method not allowed" });
  }
}

async function handleGet(id: string, res: NextApiResponse) {
  try {
    const convention = await Convention.findById(id)
      .populate("fournisseurId")
      .lean();

    if (!convention) {
      return res.status(404).json({ message: "Convention not found" });
    }

    // Populate consultation and its relationships
    if ((convention as any).consultationId) {
      const consultation = await Consultation.findById(
        (convention as any).consultationId,
      )
        .populate({
          path: "besoinsId",
        })
        .lean();

      if (consultation) {
        (convention as any).consultationId = consultation;
      }
    }

    return res.status(200).json(convention);
  } catch (error) {
    console.error("Error fetching convention:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

async function handlePut(
  id: string,
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    const { montantTotal, incoterms, delais, notes, documentFiles } = req.body;

    const updateData: any = {};

    if (montantTotal !== undefined) updateData.montantTotal = montantTotal;
    if (incoterms !== undefined) updateData.incoterms = incoterms;
    if (delais !== undefined) updateData.delais = delais;
    if (notes !== undefined) updateData.notes = notes;
    if (documentFiles !== undefined) updateData.documentFiles = documentFiles;

    const convention = await Convention.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true },
    )
      .populate("fournisseurId")
      .lean();

    if (!convention) {
      return res.status(404).json({ message: "Convention not found" });
    }

    return res.status(200).json(convention);
  } catch (error) {
    console.error("Error updating convention:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

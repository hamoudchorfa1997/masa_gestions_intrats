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

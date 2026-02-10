import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Ecart from "@/models/Ecart";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import mongoose from "mongoose";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  await dbConnect();

  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  return justifyEcart(req, res);
}

// POST /api/ecarts/justify - Add justification to ecart
async function justifyEcart(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { ecartId, reason, supportingDocuments, notes } = req.body;

    if (!ecartId || !reason) {
      return res.status(400).json({
        message: "Missing required fields: ecartId, reason",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(ecartId)) {
      return res.status(400).json({ message: "Invalid ecart ID" });
    }

    const ecart = await Ecart.findById(ecartId);

    if (!ecart) {
      return res.status(404).json({ message: "Ecart not found" });
    }

    // Add justification
    if (!ecart.justifications) {
      ecart.justifications = [];
    }

    ecart.justifications.push({
      submittedBy: new mongoose.Types.ObjectId(session.user.id),
      submittedAt: new Date(),
      reason,
      supportingDocuments: supportingDocuments || [],
      notes: notes || undefined,
    });

    // Update status to JUSTIFIED if it was PENDING
    if (ecart.status === "PENDING") {
      ecart.status = "JUSTIFIED";

      if (!ecart.status_history) {
        ecart.status_history = [];
      }

      ecart.status_history.push({
        status: "JUSTIFIED",
        changedBy: new mongoose.Types.ObjectId(session.user.id),
        changedAt: new Date(),
        reason: "Justification submitted",
      });
    }

    await ecart.save();

    await ecart.populate([
      { path: "createdBy", select: "fullName email" },
      { path: "validatedBy", select: "fullName email" },
      { path: "productId", select: "name" },
      { path: "entrepotId", select: "name" },
      { path: "justifications.submittedBy", select: "fullName email" },
    ]);

    return res.status(200).json({
      message: "Justification added successfully",
      data: ecart,
    });
  } catch (error) {
    console.error("Error justifying ecart:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

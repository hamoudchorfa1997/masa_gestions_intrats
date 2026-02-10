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

  return validateEcart(req, res);
}

// POST /api/ecarts/validate - Validate ecart
async function validateEcart(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { ecartId, notes } = req.body;

    if (!ecartId) {
      return res
        .status(400)
        .json({ message: "Missing required field: ecartId" });
    }

    if (!mongoose.Types.ObjectId.isValid(ecartId)) {
      return res.status(400).json({ message: "Invalid ecart ID" });
    }

    const ecart = await Ecart.findById(ecartId);

    if (!ecart) {
      return res.status(404).json({ message: "Ecart not found" });
    }

    // Check if ecart can be validated
    if (ecart.status !== "JUSTIFIED" && ecart.status !== "PENDING") {
      return res.status(400).json({
        message: `Cannot validate ecart with status: ${ecart.status}`,
      });
    }

    // Update status to VALIDATED
    ecart.status = "VALIDATED";
    ecart.validatedBy = new mongoose.Types.ObjectId(session.user.id);
    ecart.validatedAt = new Date();

    if (!ecart.status_history) {
      ecart.status_history = [];
    }

    ecart.status_history.push({
      status: "VALIDATED",
      changedBy: new mongoose.Types.ObjectId(session.user.id),
      changedAt: new Date(),
      reason: notes || "Ecart validated",
    });

    await ecart.save();

    await ecart.populate([
      { path: "createdBy", select: "fullName email" },
      { path: "validatedBy", select: "fullName email" },
      { path: "productId", select: "name" },
      { path: "entrepotId", select: "name" },
      { path: "justifications.submittedBy", select: "fullName email" },
    ]);

    return res.status(200).json({
      message: "Ecart validated successfully",
      data: ecart,
    });
  } catch (error) {
    console.error("Error validating ecart:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

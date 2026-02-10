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

  return rejectEcart(req, res);
}

// POST /api/ecarts/reject - Reject ecart
async function rejectEcart(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { ecartId, rejectionReason } = req.body;

    if (!ecartId || !rejectionReason) {
      return res.status(400).json({
        message: "Missing required fields: ecartId, rejectionReason",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(ecartId)) {
      return res.status(400).json({ message: "Invalid ecart ID" });
    }

    const ecart = await Ecart.findById(ecartId);

    if (!ecart) {
      return res.status(404).json({ message: "Ecart not found" });
    }

    // Check if ecart can be rejected
    if (ecart.status === "RESOLVED" || ecart.status === "REJECTED") {
      return res.status(400).json({
        message: `Cannot reject ecart with status: ${ecart.status}`,
      });
    }

    // Update status to REJECTED
    ecart.status = "REJECTED";
    ecart.rejectedBy = new mongoose.Types.ObjectId(session.user.id);
    ecart.rejectedAt = new Date();
    ecart.rejectionReason = rejectionReason;

    if (!ecart.status_history) {
      ecart.status_history = [];
    }

    ecart.status_history.push({
      status: "REJECTED",
      changedBy: new mongoose.Types.ObjectId(session.user.id),
      changedAt: new Date(),
      reason: rejectionReason,
    });

    await ecart.save();

    await ecart.populate([
      { path: "createdBy", select: "fullName email" },
      { path: "validatedBy", select: "fullName email" },
      { path: "rejectedBy", select: "fullName email" },
      { path: "productId", select: "name" },
      { path: "entrepotId", select: "name" },
    ]);

    return res.status(200).json({
      message: "Ecart rejected successfully",
      data: ecart,
    });
  } catch (error) {
    console.error("Error rejecting ecart:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

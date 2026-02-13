import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import LetterOfCredit from "@/models/LetterOfCredit";
import { getServerSession } from "next-auth/next";

import { validateTransition } from "@/lib/lettre-credit-workflow";
import { LetterOfCreditStatus } from "@/constants/status";
import { authOptions } from "@/lib/auth/config";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  await dbConnect();

  try {
    // Get user session
    const session = await getServerSession(req, res, authOptions);
    if (!session || !session.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { id } = req.query;
    const { newStatus, notes } = req.body;

    if (!id || typeof id !== "string") {
      return res.status(400).json({ message: "Invalid ID" });
    }

    if (!newStatus) {
      return res.status(400).json({ message: "New status is required" });
    }

    // Fetch the letter of credit
    const letterOfCredit = await LetterOfCredit.findById(id);
    if (!letterOfCredit) {
      return res.status(404).json({ message: "Letter of Credit not found" });
    }

    // Get user permissions
    const userPermissions = (session.user as any).permissions || [];

    // Validate the transition
    const validation = validateTransition(
      letterOfCredit.currentStatus as LetterOfCreditStatus,
      newStatus as LetterOfCreditStatus,
      userPermissions,
    );

    if (!validation.valid) {
      return res.status(403).json({ message: validation.error });
    }

    // Update status and add to history
    letterOfCredit.currentStatus = newStatus;
    letterOfCredit.statusHistory.push({
      status: newStatus,
      changedAt: new Date(),
      changedBy: (session.user as any)._id,
      notes,
    });

    // Set validatedAt if status is CDD_CONFIRMED or later
    if (newStatus === "LC_CONFIRMED" && !letterOfCredit.validatedAt) {
      letterOfCredit.validatedAt = new Date();
    }

    await letterOfCredit.save();

    return res.status(200).json({
      message: "Status updated successfully",
      data: letterOfCredit,
    });
  } catch (error: any) {
    console.error("Error changing status:", error);
    return res.status(500).json({
      message: error.message || "Internal server error",
    });
  }
}

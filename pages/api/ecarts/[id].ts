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

  switch (req.method) {
    case "GET":
      return getEcartDetail(req, res);
    case "PUT":
      return updateEcart(req, res);
    case "DELETE":
      return deleteEcart(req, res);
    default:
      return res.status(405).json({ message: "Method not allowed" });
  }
}

// GET /api/ecarts/[id] - Get ecart detail
async function getEcartDetail(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { id } = req.query;

    if (!mongoose.Types.ObjectId.isValid(id as string)) {
      return res.status(400).json({ message: "Invalid ecart ID" });
    }

    const ecart = await Ecart.findById(id)
      .populate("createdBy", "fullName email")
      .populate("validatedBy", "fullName email")
      .populate("rejectedBy", "fullName email")
      .populate("productId", "name")
      .populate("entrepotId", "name location")
      .populate("justifications.submittedBy", "fullName email")
      .populate("stockAdjustment.adjustedBy", "fullName email")
      .populate("stockAdjustment.stockOperationIds");

    if (!ecart) {
      return res.status(404).json({ message: "Ecart not found" });
    }

    return res.status(200).json({ data: ecart });
  } catch (error) {
    console.error("Error getting ecart detail:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

// PUT /api/ecarts/[id] - Update ecart
async function updateEcart(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { id } = req.query;
    const { description, details } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id as string)) {
      return res.status(400).json({ message: "Invalid ecart ID" });
    }

    const ecart = await Ecart.findById(id);

    if (!ecart) {
      return res.status(404).json({ message: "Ecart not found" });
    }

    // Only allow updating if status is PENDING or JUSTIFIED
    if (ecart.status !== "PENDING" && ecart.status !== "JUSTIFIED") {
      return res.status(400).json({
        message: "Cannot update ecart with status: " + ecart.status,
      });
    }

    if (description) ecart.description = description;
    if (details) ecart.details = details;

    await ecart.save();

    await ecart.populate([
      { path: "createdBy", select: "fullName email" },
      { path: "productId", select: "name" },
      { path: "entrepotId", select: "name" },
    ]);

    return res.status(200).json({ data: ecart });
  } catch (error) {
    console.error("Error updating ecart:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

// DELETE /api/ecarts/[id] - Delete ecart (only if PENDING)
async function deleteEcart(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { id } = req.query;

    if (!mongoose.Types.ObjectId.isValid(id as string)) {
      return res.status(400).json({ message: "Invalid ecart ID" });
    }

    const ecart = await Ecart.findById(id);

    if (!ecart) {
      return res.status(404).json({ message: "Ecart not found" });
    }

    // Only allow deletion if status is PENDING
    if (ecart.status !== "PENDING") {
      return res.status(400).json({
        message: "Can only delete ecarts with PENDING status",
      });
    }

    await Ecart.findByIdAndDelete(id);

    return res.status(200).json({ message: "Ecart deleted successfully" });
  } catch (error) {
    console.error("Error deleting ecart:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

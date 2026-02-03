import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import AutorisationAchat from "@/models/AutorisationAchat";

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
    const autorisation = await AutorisationAchat.findById(id)
      .populate("beneficiaireId", "nameFr nameAr nni phoneNumber address")
      .populate("campaignId", "name startDate endDate")
      .populate("products.productId", "name unit price")
      .populate("validatedBy", "name email");

    if (!autorisation) {
      return res.status(404).json({ message: "Autorisation not found" });
    }

    return res.status(200).json({
      success: true,
      data: autorisation,
    });
  } catch (error) {
    console.error("Error fetching autorisation:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

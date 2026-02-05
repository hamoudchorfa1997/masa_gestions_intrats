import type { NextApiRequest, NextApiResponse } from "next";
import StockLot from "@/models/StockLot";
import connectDB from "@/lib/db";

/**
 * GET /api/stockage-logistique/all-lots
 * Fetch all lots in all warehouses
 * Query params: entrepotId, productId
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    await connectDB();

    const { entrepotId, productId } = req.query;

    // Build filter
    const filter: any = { quantity: { $gt: 0 } }; // Only lots with available quantity

    if (entrepotId) {
      filter.entrepotId = entrepotId;
    }

    if (productId) {
      filter.productId = productId;
    }

    // Query all lots, sorted by enteredAt (oldest first for FIFO)
    const lots = await StockLot.find(filter)
      .sort({ enteredAt: 1 })
      .select(
        "lotId productId entrepotId quantity enteredAt qualityStatus expirationDate sourceType",
      )
      .lean();

    return res.status(200).json(lots || []);
  } catch (error: any) {
    console.error("Error fetching all lots:", error);
    return res.status(500).json({
      message: error.message || "Internal server error",
    });
  }
}

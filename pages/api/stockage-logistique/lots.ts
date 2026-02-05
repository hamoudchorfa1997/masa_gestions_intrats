import type { NextApiRequest, NextApiResponse } from "next";
import StockLot from "@/models/StockLot";
import connectDB from "@/lib/db";

/**
 * GET /api/stockage-logistique/lots
 * Fetch available lots for a product in a specific warehouse
 * Query params:
 *  - productId: Product ID
 *  - entrepotId: Warehouse ID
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

    const { productId, entrepotId } = req.query;

    if (!productId || !entrepotId) {
      return res.status(400).json({
        message: "productId and entrepotId are required",
      });
    }

    // Query available lots (quantity > 0) sorted by FIFO (oldest first)
    const lots = await StockLot.find({
      productId,
      entrepotId,
      quantity: { $gt: 0 },
    })
      .sort({ enteredAt: 1 }) // FIFO: oldest first
      .select(
        "lotId productId entrepotId quantity enteredAt qualityStatus expirationDate sourceType",
      )
      .lean();

    return res.status(200).json(lots || []);
  } catch (error: any) {
    console.error("Error fetching available lots:", error);
    return res.status(500).json({
      message: error.message || "Internal server error",
    });
  }
}

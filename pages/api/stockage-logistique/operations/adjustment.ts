import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import connectDB from "@/lib/db";
import { recordStockAdjustment } from "@/lib/stock-adjustment";
import { authOptions } from "@/lib/auth/config";

/**
 * POST /api/stockage-logistique/operations/adjustment
 * Record manual stock adjustments (from inventory counts)
 *
 * Body:
 * {
 *   lotId: string
 *   adjustment: number (positive or negative, e.g., +5 or -3)
 *   adjustmentReason: string (e.g., "Physical inventory count", "System correction")
 *   physicalCount?: number (actual physical count during inventory)
 *   notes?: string
 * }
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session || !session.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    await connectDB();

    const { lotId, adjustment, adjustmentReason, physicalCount, notes } =
      req.body;

    // Validation
    if (!lotId || adjustment === undefined) {
      return res.status(400).json({
        message: "Missing or invalid required fields: lotId, adjustment",
      });
    }

    if (adjustment === 0) {
      return res.status(400).json({
        message: "Adjustment cannot be zero",
      });
    }

    if (!adjustmentReason || adjustmentReason.trim() === "") {
      return res.status(400).json({
        message: "Adjustment reason is required",
      });
    }

    // Record the adjustment
    const result = await recordStockAdjustment({
      lotId,
      adjustment,
      userId: session.user.id,
      adjustmentReason,
      physicalCount,
      notes,
    });

    if (!result.success) {
      const statusMap: Record<string, number> = {
        LOT_NOT_FOUND: 404,
        NEGATIVE_QUANTITY: 400,
        INTERNAL_ERROR: 500,
      };
      const statusCode = statusMap[result.error || "INTERNAL_ERROR"] || 500;
      return res.status(statusCode).json({
        success: false,
        message: result.message,
      });
    }

    return res.status(200).json(result);
  } catch (error: any) {
    console.error("Error recording adjustment:", error);
    return res.status(500).json({
      message: error.message || "Internal server error",
    });
  }
}

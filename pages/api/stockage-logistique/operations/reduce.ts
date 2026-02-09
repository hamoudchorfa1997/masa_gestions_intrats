import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import connectDB from "@/lib/db";
import { recordStockReduction } from "@/lib/stock-operations";
import { authOptions } from "@/lib/auth/config";

/**
 * POST /api/stockage-logistique/operations/reduce
 * Record stock reduction operations: RETURN, DAMAGE, LOSS, DISPOSAL
 *
 * Body:
 * {
 *   lotId: string
 *   operationType: "RETURN" | "DAMAGE" | "LOSS" | "DISPOSAL"
 *   quantity: number (quantity affected)
 *   reason?: string
 *   details?: {
 *     // For RETURN:
 *     returnedTo?: string
 *
 *     // For DAMAGE:
 *     damageSeverity?: "MINOR" | "MODERATE" | "SEVERE"
 *     damageCause?: string
 *
 *     // For LOSS:
 *     lossReason?: string
 *     reportedBy?: string
 *
 *     // For DISPOSAL:
 *     disposalMethod?: string
 *     certificationNumber?: string
 *     disposalDate?: Date
 *
 *     notes?: string
 *   }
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

    const { lotId, operationType, quantity, reason, details } = req.body;

    // Validation
    if (!lotId || !operationType || quantity === undefined || quantity <= 0) {
      return res.status(400).json({
        message:
          "Missing or invalid required fields: lotId, operationType, quantity",
      });
    }

    // Validate operation type
    const validOperations = ["RETURN", "DAMAGE", "LOSS", "DISPOSAL"];
    if (!validOperations.includes(operationType)) {
      return res.status(400).json({
        message: `Invalid operationType. Must be one of: ${validOperations.join(", ")}`,
      });
    }

    // Operation-specific validations
    if (operationType === "DAMAGE") {
      if (
        details?.damageSeverity &&
        !["MINOR", "MODERATE", "SEVERE"].includes(details.damageSeverity)
      ) {
        return res.status(400).json({
          message:
            "Invalid damageSeverity. Must be: MINOR, MODERATE, or SEVERE",
        });
      }
    }

    if (operationType === "LOSS" && !details?.lossReason) {
      return res.status(400).json({
        message: "Loss reason is required in details.lossReason",
      });
    }

    if (operationType === "DISPOSAL" && !details?.disposalMethod) {
      return res.status(400).json({
        message: "Disposal method is required in details.disposalMethod",
      });
    }

    // Build the reason string
    let finalReason = reason;
    if (!finalReason) {
      const reasonMap: Record<string, string> = {
        RETURN: "Stock return",
        DAMAGE: details?.damageCause || "Stock damaged",
        LOSS: details?.lossReason || "Stock loss",
        DISPOSAL: `Disposed via ${details?.disposalMethod || "unknown method"}`,
      };
      finalReason = reasonMap[operationType];
    }

    // Record the operation
    const result = await recordStockReduction({
      lotId,
      operationType: operationType as "RETURN" | "DAMAGE" | "LOSS" | "DISPOSAL",
      quantity,
      userId: session.user.id,
      reason: finalReason,
      details,
    });

    if (!result.success) {
      const statusMap: Record<string, number> = {
        LOT_NOT_FOUND: 404,
        INSUFFICIENT_QUANTITY: 400,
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
    console.error("Error recording stock reduction:", error);
    return res.status(500).json({
      message: error.message || "Internal server error",
    });
  }
}

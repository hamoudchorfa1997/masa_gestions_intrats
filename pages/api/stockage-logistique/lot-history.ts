import type { NextApiRequest, NextApiResponse } from "next";
import connectDB from "@/lib/db";
import StockLot from "@/models/StockLot";
import StockOperation from "@/models/StockOperation";
import StockMovement from "@/models/StockMovement";
import { Types } from "mongoose";

/**
 * GET /api/stockage-logistique/lot-history/[lotId]
 * Fetch complete history/traceability of a lot
 *
 * Returns:
 * {
 *   lot: { basic lot info },
 *   timeline: [
 *     { event: "CREATED", type: "RECEPTION"/"TRANSFER", ... },
 *     { event: "MOVED", type: "TRANSFER", from: warehouse, to: warehouse, ... },
 *     { event: "MODIFIED", type: "DAMAGE"/"LOSS"/"RETURN"/"DISPOSAL"/"ADJUSTMENT", ... }
 *   ]
 * }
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

    const { lotId } = req.query;

    if (!lotId || typeof lotId !== "string") {
      return res.status(400).json({
        message: "Missing or invalid lotId",
      });
    }

    // Find the lot
    const lot = await StockLot.findOne({ lotId })
      .populate("entrepotId", "name location")
      .populate("productId", "name unit")
      .lean();

    if (!lot) {
      return res.status(404).json({
        message: "Lot not found",
      });
    }

    // Get all operations for this lot
    const operations = await StockOperation.find({ lotId })
      .populate("createdBy", "name email")
      .sort({ createdAt: 1 })
      .lean();

    // Get all movements involving this lot
    const movements = await StockMovement.find({
      "products.allocatedFromLots.lotId": lotId,
    })
      .populate("entrepotDepartId", "name location")
      .populate("entrepotDestinationId", "name location")
      .populate("movedBy", "name email")
      .sort({ movedAt: 1 })
      .lean();

    // Build timeline
    const timeline: any[] = [];

    // Add creation event
    timeline.push({
      event: "CREATED",
      type: "LOT_CREATION",
      sourceType: lot.sourceType,
      timestamp: lot.enteredAt,
      details: {
        entrepotId: lot.entrepotId,
        entrepot: lot.entrepotId,
      },
    });

    // Add all movements
    movements.forEach((movement) => {
      const movedProduct = movement.products.find((p: any) =>
        p.allocatedFromLots.some((l: any) => l.lotId === lotId),
      );

      if (movedProduct) {
        const allocatedLot = movedProduct.allocatedFromLots.find(
          (l: any) => l.lotId === lotId,
        );

        timeline.push({
          event: "MOVED",
          type: "TRANSFER",
          timestamp: movement.movedAt,
          from: movement.entrepotDepartId,
          to: movement.entrepotDestinationId,
          quantity: allocatedLot.quantityFromLot,
          movedBy: movement.movedBy,
        });
      }
    });

    // Add all operations
    operations.forEach((operation) => {
      timeline.push({
        event: "MODIFIED",
        type: operation.operationType,
        timestamp: operation.createdAt,
        quantity: {
          previous: operation.previousQuantity,
          affected: operation.affectedQuantity,
          new: operation.newQuantity,
        },
        reason: operation.reason,
        details: operation.details,
        createdBy: operation.createdBy,
      });
    });

    // Sort timeline by timestamp
    timeline.sort(
      (a, b) =>
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
    );

    return res.status(200).json({
      success: true,
      lot: {
        _id: lot._id,
        lotId: lot.lotId,
        product: lot.productId,
        entrepot: lot.entrepotId,
        currentQuantity: lot.quantity,
        qualityStatus: lot.qualityStatus,
        expirationDate: lot.expirationDate,
        sourceType: lot.sourceType,
      },
      timeline,
      summary: {
        totalEvents: timeline.length,
        created: lot.enteredAt,
        lastModified:
          timeline.length > 0 ? timeline[timeline.length - 1].timestamp : null,
        currentStatus: lot.quantity > 0 ? "ACTIVE" : "EXHAUSTED",
      },
    });
  } catch (error: any) {
    console.error("Error fetching lot history:", error);
    return res.status(500).json({
      message: error.message || "Internal server error",
    });
  }
}

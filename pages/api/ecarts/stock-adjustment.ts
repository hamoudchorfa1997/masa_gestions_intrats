import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Ecart from "@/models/Ecart";
import StockOperation from "@/models/StockOperation";
import StockLot from "@/models/StockLot";
import Stock from "@/models/Stock";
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

  return createStockAdjustment(req, res);
}

// POST /api/ecarts/stock-adjustment - Create stock adjustment
async function createStockAdjustment(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { ecartId, adjustmentType, affectedLots, notes } = req.body;

    if (!ecartId || !adjustmentType || !affectedLots) {
      return res.status(400).json({
        message:
          "Missing required fields: ecartId, adjustmentType, affectedLots",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(ecartId)) {
      return res.status(400).json({ message: "Invalid ecart ID" });
    }

    // Validate adjustmentType
    const validTypes = ["DAMAGE", "RETURN", "LOSS", "ADJUSTMENT"];
    if (!validTypes.includes(adjustmentType)) {
      return res.status(400).json({
        message: `Invalid adjustment type. Must be one of: ${validTypes.join(", ")}`,
      });
    }

    const ecart = await Ecart.findById(ecartId);

    if (!ecart) {
      return res.status(404).json({ message: "Ecart not found" });
    }

    // Calculate total affected quantity
    let totalAffectedQuantity = 0;
    const stockOperationIds: mongoose.Types.ObjectId[] = [];

    // Process each affected lot
    for (const lotData of affectedLots) {
      const { lotId, quantity } = lotData;

      if (!lotId || !quantity) {
        return res.status(400).json({
          message: "Each affected lot must have lotId and quantity",
        });
      }

      // Find the stock lot
      const stockLot = await StockLot.findOne({ lotId });

      if (!stockLot) {
        return res.status(404).json({
          message: `Stock lot ${lotId} not found`,
        });
      }

      if (stockLot.quantity < quantity) {
        return res.status(400).json({
          message: `Insufficient quantity in lot ${lotId}. Available: ${stockLot.quantity}, Requested: ${quantity}`,
        });
      }

      // Create stock operation
      const previousQuantity = stockLot.quantity;
      const newQuantity = previousQuantity - quantity;

      const stockOperation = new StockOperation({
        lotId,
        operationType: adjustmentType,
        affectedQuantity: quantity,
        previousQuantity,
        newQuantity,
        reason: `Stock adjustment for ecart: ${ecart.description}`,
        details: {
          ecartId: ecart._id,
          adjustmentNotes: notes,
        },
        createdBy: new mongoose.Types.ObjectId(session.user.id),
      });

      await stockOperation.save();
      stockOperationIds.push(stockOperation._id as mongoose.Types.ObjectId);

      // Update stock lot quantity
      stockLot.quantity = newQuantity;
      await stockLot.save();

      // Update stock aggregate
      const stock = await Stock.findOne({
        entrepotId: stockLot.entrepotId,
        productId: stockLot.productId,
      });

      if (stock) {
        stock.actualQuantity -= quantity;
        stock.lastUpdatedAt = new Date();
        await stock.save();
      }

      totalAffectedQuantity += quantity;
    }

    // Create stock adjustment record in ecart
    ecart.stockAdjustment = {
      type: adjustmentType,
      quantity: totalAffectedQuantity,
      affectedLots: affectedLots,
      adjustedAt: new Date(),
      adjustedBy: new mongoose.Types.ObjectId(session.user.id),
      notes: notes || undefined,
      stockOperationIds: stockOperationIds,
    };

    // Update ecart status to RESOLVED
    if (ecart.status !== "RESOLVED") {
      ecart.status = "RESOLVED";
      ecart.resolvedAt = new Date();

      if (!ecart.status_history) {
        ecart.status_history = [];
      }

      ecart.status_history.push({
        status: "RESOLVED",
        changedBy: new mongoose.Types.ObjectId(session.user.id),
        changedAt: new Date(),
        reason: `Stock adjustment completed: ${adjustmentType}`,
      });
    }

    await ecart.save();

    await ecart.populate([
      { path: "createdBy", select: "fullName email" },
      { path: "validatedBy", select: "fullName email" },
      { path: "productId", select: "name" },
      { path: "entrepotId", select: "name" },
      { path: "stockAdjustment.adjustedBy", select: "fullName email" },
      { path: "stockAdjustment.stockOperationIds" },
    ]);

    return res.status(200).json({
      message: "Stock adjustment created successfully",
      data: ecart,
    });
  } catch (error) {
    console.error("Error creating stock adjustment:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

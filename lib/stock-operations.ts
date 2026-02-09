import StockLot from "@/models/StockLot";
import StockOperation from "@/models/StockOperation";

/**
 * Shared utility for stock reduction operations
 * Handles: RETURN, DAMAGE, LOSS, DISPOSAL
 */

export interface StockReductionParams {
  lotId: string;
  operationType: "RETURN" | "DAMAGE" | "LOSS" | "DISPOSAL";
  quantity: number;
  userId: string;
  reason: string;
  details?: Record<string, any>;
}

export interface StockReductionResult {
  success: boolean;
  message: string;
  operation?: {
    _id: string;
    operationType: string;
    affectedQuantity: number;
    previousQuantity: number;
    newQuantity: number;
    reason: string;
    details?: Record<string, any>;
    createdAt: Date;
  };
  updatedLot?: {
    lotId: string;
    quantity: number;
    qualityStatus?: string;
  };
  error?: string;
}

/**
 * Record a stock reduction operation
 */
export async function recordStockReduction(
  params: StockReductionParams,
): Promise<StockReductionResult> {
  try {
    const { lotId, operationType, quantity, userId, reason, details } = params;

    // Find the lot
    const lot = await StockLot.findOne({ lotId });
    if (!lot) {
      return {
        success: false,
        message: "Lot not found",
        error: "LOT_NOT_FOUND",
      };
    }

    // Validate sufficient quantity
    if (lot.quantity < quantity) {
      return {
        success: false,
        message: `Insufficient quantity. Available: ${lot.quantity}, Requested: ${quantity}`,
        error: "INSUFFICIENT_QUANTITY",
      };
    }

    const previousQuantity = lot.quantity;
    const newQuantity = previousQuantity - quantity;

    // Create StockOperation record
    const operation = await StockOperation.create({
      lotId,
      operationType,
      affectedQuantity: quantity,
      previousQuantity,
      newQuantity,
      reason,
      details: details || {},
      createdBy: userId,
    });

    // Update the lot quantity
    lot.quantity = newQuantity;

    // Update quality status for DAMAGE operations
    if (operationType === "DAMAGE" && newQuantity === 0) {
      lot.qualityStatus = "DAMAGED";
    }

    await lot.save();

    return {
      success: true,
      message: `${operationType} recorded successfully`,
      operation: {
        _id: operation._id.toString(),
        operationType: operation.operationType,
        affectedQuantity: operation.affectedQuantity,
        previousQuantity: operation.previousQuantity,
        newQuantity: operation.newQuantity,
        reason: operation.reason,
        details: operation.details,
        createdAt: operation.createdAt,
      },
      updatedLot: {
        lotId: lot.lotId,
        quantity: lot.quantity,
        qualityStatus: lot.qualityStatus,
      },
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message || "Internal server error",
      error: error.code || "INTERNAL_ERROR",
    };
  }
}

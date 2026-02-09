import StockLot from "@/models/StockLot";
import StockOperation from "@/models/StockOperation";

/**
 * Shared utility for stock adjustment operations
 * Handles: ADJUSTMENT (bidirectional - can add or remove)
 */

export interface StockAdjustmentParams {
  lotId: string;
  adjustment: number; // Positive or negative
  userId: string;
  adjustmentReason: string;
  physicalCount?: number;
  notes?: string;
}

export interface StockAdjustmentResult {
  success: boolean;
  message: string;
  operation?: {
    _id: string;
    operationType: string;
    adjustment: number;
    previousQuantity: number;
    newQuantity: number;
    reason: string;
    details?: Record<string, any>;
    createdAt: Date;
  };
  updatedLot?: {
    lotId: string;
    quantity: number;
  };
  error?: string;
}

/**
 * Record a stock adjustment operation
 */
export async function recordStockAdjustment(
  params: StockAdjustmentParams,
): Promise<StockAdjustmentResult> {
  try {
    const {
      lotId,
      adjustment,
      userId,
      adjustmentReason,
      physicalCount,
      notes,
    } = params;

    // Find the lot
    const lot = await StockLot.findOne({ lotId });
    if (!lot) {
      return {
        success: false,
        message: "Lot not found",
        error: "LOT_NOT_FOUND",
      };
    }

    const previousQuantity = lot.quantity;
    const newQuantity = previousQuantity + adjustment;

    // Validate new quantity is not negative
    if (newQuantity < 0) {
      return {
        success: false,
        message: `Adjustment would result in negative quantity. Current: ${previousQuantity}, Adjustment: ${adjustment}, Result would be: ${newQuantity}`,
        error: "NEGATIVE_QUANTITY",
      };
    }

    // Create StockOperation record
    const operation = await StockOperation.create({
      lotId,
      operationType: "ADJUSTMENT",
      affectedQuantity: Math.abs(adjustment),
      previousQuantity,
      newQuantity,
      reason: adjustmentReason,
      details: {
        adjustmentReason,
        adjustmentType: adjustment > 0 ? "ADDITION" : "REMOVAL",
        physicalCount,
        notes,
      },
      createdBy: userId,
    });

    // Update the lot quantity
    lot.quantity = newQuantity;
    await lot.save();

    return {
      success: true,
      message: "Stock adjustment recorded successfully",
      operation: {
        _id: operation._id.toString(),
        operationType: operation.operationType,
        adjustment,
        previousQuantity: operation.previousQuantity,
        newQuantity: operation.newQuantity,
        reason: operation.reason,
        details: operation.details,
        createdAt: operation.createdAt,
      },
      updatedLot: {
        lotId: lot.lotId,
        quantity: lot.quantity,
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

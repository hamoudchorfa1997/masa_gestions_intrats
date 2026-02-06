import mongoose, { Schema, Document } from "mongoose";

export interface IStockOperation extends Document {
  lotId: string;
  operationType: "RETURN" | "DAMAGE" | "LOSS" | "DISPOSAL" | "ADJUSTMENT";
  affectedQuantity: number; // Quantity affected by this operation
  previousQuantity: number; // Quantity before operation
  newQuantity: number; // Quantity after operation
  reason?: string; // Reason for operation (e.g., "Damaged during transport", "Expired")
  details?: {
    // Additional context depending on operation type
    returnedTo?: mongoose.Types.ObjectId; // For RETURN: destination warehouse/supplier
    damageSeverity?: "MINOR" | "MODERATE" | "SEVERE"; // For DAMAGE
    lossReason?: string; // For LOSS: detailed reason
    disposalMethod?: string; // For DISPOSAL: how disposed
    adjustmentReason?: string; // For ADJUSTMENT: why adjusted
    notes?: string;
  };
  createdBy: mongoose.Types.ObjectId; // User who performed operation
  createdAt: Date;
  updatedAt: Date;
}

const StockOperationSchema = new Schema<IStockOperation>(
  {
    lotId: {
      type: String,
      required: true,
      index: true,
    },
    operationType: {
      type: String,
      enum: ["RETURN", "DAMAGE", "LOSS", "DISPOSAL", "ADJUSTMENT"],
      required: true,
      index: true,
    },
    affectedQuantity: {
      type: Number,
      required: true,
      min: 0,
    },
    previousQuantity: {
      type: Number,
      required: true,
      min: 0,
    },
    newQuantity: {
      type: Number,
      required: true,
      min: 0,
    },
    reason: {
      type: String,
    },
    details: {
      type: Schema.Types.Mixed,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

// Indexes for efficient queries
StockOperationSchema.index({ lotId: 1, createdAt: -1 });
StockOperationSchema.index({ operationType: 1, createdAt: -1 });
StockOperationSchema.index({ createdBy: 1, createdAt: -1 });

export default mongoose.models.StockOperation ||
  mongoose.model<IStockOperation>("StockOperation", StockOperationSchema);

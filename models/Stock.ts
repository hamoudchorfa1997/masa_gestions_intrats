import mongoose, { Schema, Document } from "mongoose";

export interface IStock extends Document {
  entrepotId: mongoose.Types.ObjectId;
  productId: mongoose.Types.ObjectId;
  theoreticalQuantity: number;
  actualQuantity: number;
  lastUpdatedAt: Date;
  lastVerifiedAt: Date;
  lastRecalculatedAt: Date;
}

const StockSchema = new Schema<IStock>(
  {
    entrepotId: {
      type: Schema.Types.ObjectId,
      ref: "Entrepot",
      required: true,
    },
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    theoreticalQuantity: {
      type: Number,
      required: true,
    },
    actualQuantity: {
      type: Number,
      required: true,
    },
    lastUpdatedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    lastVerifiedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    lastRecalculatedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

// Compound index for efficient queries
StockSchema.index({ entrepotId: 1, productId: 1 }, { unique: true });

export default mongoose.models.Stock ||
  mongoose.model<IStock>("Stock", StockSchema);

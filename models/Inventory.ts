import mongoose, { Schema, Document } from "mongoose";

export interface IInventory extends Document {
  productId: mongoose.Types.ObjectId;
  entrepotId: mongoose.Types.ObjectId;

  theoreticalQuantity: number;
  actualQuantity?: number;

  lastMovementAt?: Date;
  lastInventoryAt?: Date;

  discrepancy?: number;
  status: "OK" | "EXCESS" | "SHORTAGE";

  recalculatedAt: Date;
}

const InventorySchema = new Schema<IInventory>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    entrepotId: {
      type: Schema.Types.ObjectId,
      ref: "Entrepot",
      required: true,
      index: true,
    },

    theoreticalQuantity: {
      type: Number,
      required: true,
      min: 0,
    },

    actualQuantity: {
      type: Number,
      required: false,
      min: 0,
    },

    discrepancy: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: ["OK", "EXCESS", "SHORTAGE"],
      default: "OK",
    },

    lastMovementAt: {
      type: Date,
    },

    lastInventoryAt: {
      type: Date,
    },

    recalculatedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.models.Inventory ||
  mongoose.model<IInventory>("Inventory", InventorySchema);

import { INVENTAIRE_STATUS } from "@/constants/status";
import mongoose, { Schema, Document } from "mongoose";

export interface IInventory extends Document {
  productId: mongoose.Types.ObjectId;
  entrepotId: mongoose.Types.ObjectId;
  campaignId?: mongoose.Types.ObjectId;

  theoreticalQuantity: number;
  actualQuantity?: number;

  lastMovementAt?: Date;
  inventoryAt?: Date;

  discrepancy?: number;
  status: keyof typeof INVENTAIRE_STATUS;
  comment?: string;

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
    campaignId: {
      type: Schema.Types.ObjectId,
      ref: "Campaign",
      required: false,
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
      enum: Object.values(INVENTAIRE_STATUS),
      default: INVENTAIRE_STATUS.OK,
    },

    comment: {
      type: String,
      required: false,
    },

    lastMovementAt: {
      type: Date,
    },

    inventoryAt: {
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

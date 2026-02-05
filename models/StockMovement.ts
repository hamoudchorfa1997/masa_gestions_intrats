import mongoose, { Schema, Document } from "mongoose";
import { IAllocatedLot } from "./StockLot";

interface IMovementProduct {
  productId: mongoose.Types.ObjectId;
  quantity: number;
  allocatedFromLots: IAllocatedLot[];
}

export interface IStockMovement extends Document {
  entrepotDepartId: mongoose.Types.ObjectId;
  entrepotDestinationId: mongoose.Types.ObjectId;
  products: IMovementProduct[];
  movedAt: Date;
  movedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const AllocatedLotSchema = new Schema<IAllocatedLot>(
  {
    lotId: {
      type: String,
      required: true,
    },
    quantityFromLot: {
      type: Number,
      required: true,
    },
  },
  { _id: false },
);

const MovementProductSchema = new Schema<IMovementProduct>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
    allocatedFromLots: {
      type: [AllocatedLotSchema],
      default: [],
    },
  },
  { _id: false },
);

const StockMovementSchema = new Schema<IStockMovement>(
  {
    entrepotDepartId: {
      type: Schema.Types.ObjectId,
      ref: "Warehouse",
      required: true,
    },
    entrepotDestinationId: {
      type: Schema.Types.ObjectId,
      ref: "Warehouse",
      required: true,
    },
    products: {
      type: [MovementProductSchema],
      required: true,
    },
    movedAt: { type: Date, required: true },
    movedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  {
    timestamps: true,
  },
);

// Index for efficient queries by stock
StockMovementSchema.index({ stockId: 1, createdAt: -1 });

export default mongoose.models.StockMovement ||
  mongoose.model<IStockMovement>("StockMovement", StockMovementSchema);

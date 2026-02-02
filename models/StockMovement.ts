import mongoose, { Schema, Document } from "mongoose";

export interface IStockMovement extends Document {
  entreportDepartId: mongoose.Types.ObjectId;
  entrepotDestinationId: mongoose.Types.ObjectId;
  products: {
    productId: mongoose.Types.ObjectId;
    quantity: number;
  }[];
  movedAt: Date;
  movedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const StockMovementSchema = new Schema<IStockMovement>(
  {
    entreportDepartId: {
      type: Schema.Types.ObjectId,
      ref: "Warehouse",
      required: true,
    },
    entrepotDestinationId: {
      type: Schema.Types.ObjectId,
      ref: "Warehouse",
      required: true,
    },
    products: [
      {
        productId: {
          type: Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        quantity: { type: Number, required: true },
      },
    ],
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

import mongoose, { Schema, Document } from "mongoose";
import { BESOIN_STATUS, BesoinStatus } from "@/constants/status";
interface IBesoinProduct {
  productId: mongoose.Types.ObjectId;
  quantity: number;
}

export interface IBesoin extends Document {
  products: IBesoinProduct[];
  deliveryDeadlineAt: Date;
  justification: string;
  status: BesoinStatus;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
}

const BesoinProductSchema = new Schema<IBesoinProduct>(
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
  },
  { _id: false },
);

const BesoinSchema = new Schema<IBesoin>(
  {
    products: {
      type: [BesoinProductSchema],
      required: true,
      default: [],
    },
    deliveryDeadlineAt: {
      type: Date,
      required: true,
    },
    justification: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      required: true,
      enum: Object.values(BESOIN_STATUS),
      default: BESOIN_STATUS.DRAFT,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    createdAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.models.Besoin ||
  mongoose.model<IBesoin>("Besoin", BesoinSchema);

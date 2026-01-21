import mongoose, { Schema, Document } from "mongoose";

interface IBesoinProduct {
  productId: mongoose.Types.ObjectId;
  quantity: number;
}

export interface IBesoin extends Document {
  campaignId: mongoose.Types.ObjectId;
  products: IBesoinProduct[];
  deliveryDeadlineAt: Date;
  justification: string;
  status: "DRAFT" | "SENT" | "APPROVED" | "CAAM_SENT" | "CAAM_APPROVED";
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
  { _id: false }
);

const BesoinSchema = new Schema<IBesoin>(
  {
    campaignId: {
      type: Schema.Types.ObjectId,
      ref: "Campaign",
      required: true,
    },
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
      enum: ["DRAFT", "SENT", "APPROVED", "CAAM_SENT", "CAAM_APPROVED"],
      default: "DRAFT",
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
  }
);

export default mongoose.models.Besoin ||
  mongoose.model<IBesoin>("Besoin", BesoinSchema);

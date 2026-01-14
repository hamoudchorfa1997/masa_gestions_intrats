import mongoose, { Schema, Document } from "mongoose";

interface IAutorisationProduct {
  productId: mongoose.Types.ObjectId;
  quantity: number;
}

export interface IAutorisationAchat extends Document {
  beneficiaireId: mongoose.Types.ObjectId;
  campaignId: mongoose.Types.ObjectId;
  products: IAutorisationProduct;
  areaHa: number;
  isValidated: boolean;
  validatedBy: mongoose.Types.ObjectId;
  createdAt: Date;
}

const AutorisationProductSchema = new Schema<IAutorisationProduct>(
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

const AutorisationAchatSchema = new Schema<IAutorisationAchat>(
  {
    beneficiaireId: {
      type: Schema.Types.ObjectId,
      ref: "Beneficiaire",
      required: true,
    },
    campaignId: {
      type: Schema.Types.ObjectId,
      ref: "Campaign",
      required: true,
    },
    products: {
      type: AutorisationProductSchema,
      required: true,
    },
    areaHa: {
      type: Number,
      required: true,
    },
    isValidated: {
      type: Boolean,
      required: true,
      default: false,
    },
    validatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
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

export default mongoose.models.AutorisationAchat ||
  mongoose.model<IAutorisationAchat>(
    "AutorisationAchat",
    AutorisationAchatSchema
  );

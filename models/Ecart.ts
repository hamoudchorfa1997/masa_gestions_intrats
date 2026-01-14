import mongoose, { Schema, Document } from "mongoose";

export interface IEcart extends Document {
  type: "STOCK" | "FINANCIAL" | "DELIVERY";
  referenceId: mongoose.Types.ObjectId;
  expectedValue: number;
  actualValue: number;
  justification: string;
  isValidated: boolean;
  validatedBy: mongoose.Types.ObjectId;
  createdAt: Date;
}

const EcartSchema = new Schema<IEcart>(
  {
    type: {
      type: String,
      required: true,
      enum: ["STOCK", "FINANCIAL", "DELIVERY"],
    },
    referenceId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    expectedValue: {
      type: Number,
      required: true,
    },
    actualValue: {
      type: Number,
      required: true,
    },
    justification: {
      type: String,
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

// Index for efficient queries by type and validation status
EcartSchema.index({ type: 1, isValidated: 1 });

export default mongoose.models.Ecart ||
  mongoose.model<IEcart>("Ecart", EcartSchema);

import mongoose, { Schema, Document } from "mongoose";

export interface IContract extends Document {
  consultationId: mongoose.Types.ObjectId;
  fournisseurId: mongoose.Types.ObjectId;
  details: Record<string, any>;
  status: string;
  awardedAt: Date;
}

const ContractSchema = new Schema<IContract>(
  {
    consultationId: {
      type: Schema.Types.ObjectId,
      ref: "Consultation",
      required: true,
    },
    fournisseurId: {
      type: Schema.Types.ObjectId,
      ref: "Beneficiaire",
      required: true,
    },
    details: {
      type: Schema.Types.Mixed,
      required: true,
    },
    status: {
      type: String,
      required: true,
    },
    awardedAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Contract ||
  mongoose.model<IContract>("Contract", ContractSchema);

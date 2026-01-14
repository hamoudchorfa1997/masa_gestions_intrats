import mongoose, { Schema, Document } from "mongoose";

export interface IApprovisionnement extends Document {
  numero: string;
  campagneAgricole: string;
  dateLivraison: Date;
  status: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const ApprovisionnementSchema = new Schema<IApprovisionnement>(
  {
    numero: {
      type: String,
      required: true,
      unique: true,
    },
    campagneAgricole: {
      type: String,
      required: true,
    },
    dateLivraison: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      required: true,
      enum: ["Livré", "En cours", "Annulé"],
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Approvisionnement ||
  mongoose.model<IApprovisionnement>(
    "Approvisionnement",
    ApprovisionnementSchema
  );

import mongoose, { Schema, Document } from "mongoose";

export interface IFournisseur extends Document {
  name: string;
  address: string;
  country: string;
}

const FournisseurSchema = new Schema<IFournisseur>(
  {
    name: {
      type: String,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    country: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Fournisseur ||
  mongoose.model<IFournisseur>("Fournisseur", FournisseurSchema);

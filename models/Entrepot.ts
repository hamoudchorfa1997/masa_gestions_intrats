import mongoose, { Schema, Document } from "mongoose";

export interface IEntrepot extends Document {
  name: string;
  location: string;
}

const EntrepotSchema = new Schema<IEntrepot>(
  {
    name: {
      type: String,
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Entrepot ||
  mongoose.model<IEntrepot>("Entrepot", EntrepotSchema);

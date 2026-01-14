import mongoose, { Schema, Document } from "mongoose";

export interface IInstitution extends Document {
  name: string;
  code: string;
  type: "MA" | "CAAM" | "CSA" | "CDD";
  isActive: boolean;
}

const InstitutionSchema = new Schema<IInstitution>(
  {
    name: {
      type: String,
      required: true,
    },
    code: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      required: true,
      enum: ["MA", "CAAM", "CSA", "CDD"],
    },
    isActive: {
      type: Boolean,
      required: true,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Institution ||
  mongoose.model<IInstitution>("Institution", InstitutionSchema);

import mongoose, { Schema, Document } from "mongoose";

export interface IRole extends Document {
  name: string;
  titleAr?: string;
  titleFr?: string;
  createdAt?: Date;
}

const RoleSchema = new Schema<IRole>(
  {
    name: { type: String, required: true, unique: true, index: true },
    titleAr: String,
    titleFr: String,
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

export default (mongoose.models && mongoose.models.Role) ||
  mongoose.model<IRole>("Role", RoleSchema);

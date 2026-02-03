import mongoose, { Schema, Document } from "mongoose";
import { IRole } from "./Role";
import { IInstitution } from "./Institution";

export interface IUser extends Document {
  fullName: string;
  userName: string;
  email: string;
  phoneNumber: string;
  password: string;
  roleId: mongoose.Types.ObjectId;
  institutionId: mongoose.Types.ObjectId;
  isActive: boolean;
  mustChangePassword: boolean;
  createdAt: Date;
}

export interface IUserPopulated extends Omit<
  IUser,
  "roleId" | "institutionId"
> {
  roleId: IRole;
  institutionId: IInstitution;
}

const UserSchema = new Schema<IUser>(
  {
    fullName: {
      type: String,
      required: true,
    },
    userName: {
      type: String,
      required: true,
      unique: true,
    },
    phoneNumber: {
      type: String,
      required: false,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
      // select: false, // Ne pas retourner le password par défaut
    },
    roleId: {
      type: Schema.Types.ObjectId,
      ref: "Role",
      required: true,
    },
    institutionId: {
      type: Schema.Types.ObjectId,
      ref: "Institution",
      required: true,
    },
    isActive: {
      type: Boolean,
      required: true,
      default: true,
    },
    mustChangePassword: {
      type: Boolean,
      required: true,
      default: true,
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

export default mongoose.models.User ||
  mongoose.model<IUser>("User", UserSchema);

import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IRolePermission extends Document {
  roleId: Types.ObjectId; // reference to Role
  permission: string; // permission string (e.g. 'application:read')
  assignedAt: Date;
  assignedBy?: Types.ObjectId; // user who granted (optional)
  createdAt: Date;
  updatedAt: Date;
}

const RolePermissionSchema = new Schema<IRolePermission>(
  {
    roleId: {
      type: Schema.Types.ObjectId,
      ref: "Role",
      required: true,
      index: true,
    },
    permission: { type: String, required: true, index: true },
    assignedAt: { type: Date, default: Date.now },
    assignedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

// Prevent duplicates per role/permission
RolePermissionSchema.index({ roleId: 1, permission: 1 }, { unique: true });

const RolePermission: Model<IRolePermission> =
  (mongoose.models && mongoose.models.RolePermission) ||
  mongoose.model<IRolePermission>("RolePermission", RolePermissionSchema);
export default RolePermission;

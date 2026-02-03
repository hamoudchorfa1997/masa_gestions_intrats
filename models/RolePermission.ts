import mongoose, { Schema, Document, Model } from "mongoose";

export interface IRolePermission extends Document {
  roleId: mongoose.Types.ObjectId;
  permission: string;
  assignedAt: Date;
  assignedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const rolePermissionSchema = new Schema<IRolePermission>(
  {
    roleId: {
      type: Schema.Types.ObjectId,
      ref: "Role",
      required: true,
      index: true,
    },
    permission: {
      type: String,
      required: true,
      index: true,
    },
    assignedAt: {
      type: Date,
      default: Date.now,
    },
    assignedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  },
);

// Create compound unique index
rolePermissionSchema.index({ roleId: 1, permission: 1 }, { unique: true });

const RolePermission: Model<IRolePermission> =
  (mongoose.models && mongoose.models.RolePermission) ||
  mongoose.model<IRolePermission>("RolePermission", rolePermissionSchema);
export default RolePermission;

import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth";
import dbConnect from "@/lib/db";
import Role from "@/models/Role";
import { IRole } from "@/models/Role";
import { authOptions } from "@/lib/auth/config";
import { PERMISSIONS } from "@/constants/permissions";
import { ApiError } from "@/types/api";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  await dbConnect();

  switch (req.method) {
    case "GET":
      return handleGet(req, res);
    case "PUT":
      return handlePut(req, res);
    case "DELETE":
      return handleDelete(req, res);
    default:
      return res.status(405).json({ message: "Method not allowed" });
  }
}

async function handleGet(
  req: NextApiRequest,
  res: NextApiResponse<IRole | ApiError>,
) {
  try {
    // Get the user session
    const session = await getServerSession(req, res, authOptions);

    // Check if user is authenticated
    if (!session?.user) {
      return res.status(401).json({
        message: "Unauthorized - Please log in",
      } as ApiError);
    }

    const sessionUser = session.user as any;
    const userPermissions = sessionUser.permissions || [];
    const userRoleId = sessionUser.roleId;

    // Fetch user's role to check if it's a super admin role
    const userRole = await (
      await import("@/models/Role")
    ).default.findById(userRoleId);
    const isSuperAdmin =
      userRole && ["root", "super_admin", "admin"].includes(userRole.name);

    // Allow if user is super admin OR has the permission
    const hasPermission =
      isSuperAdmin || userPermissions.includes(PERMISSIONS.ROLE.READ);

    if (!hasPermission) {
      return res.status(403).json({
        message: "Forbidden - You don't have the required permissions",
      } as ApiError);
    }

    const { id } = req.query;
    const role = await Role.findById(id);

    if (!role) {
      return res.status(404).json({
        message: "Role not found",
      } as ApiError);
    }

    return res.status(200).json(role);
  } catch (error) {
    console.error("Error fetching role:", error);
    return res.status(500).json({
      message: "Internal server error",
    } as ApiError);
  }
}

async function handlePut(
  req: NextApiRequest,
  res: NextApiResponse<IRole | ApiError>,
) {
  try {
    // Get the user session
    const session = await getServerSession(req, res, authOptions);

    // Check if user is authenticated
    if (!session?.user) {
      return res.status(401).json({
        message: "Unauthorized - Please log in",
      } as ApiError);
    }

    const sessionUser = session.user as any;
    const userPermissions = sessionUser.permissions || [];
    const userRoleId = sessionUser.roleId;

    // Fetch user's role to check if it's a super admin role
    const userRole = await (
      await import("@/models/Role")
    ).default.findById(userRoleId);
    const isSuperAdmin =
      userRole && ["root", "super_admin", "admin"].includes(userRole.name);

    // Allow if user is super admin OR has the permission
    const hasPermission =
      isSuperAdmin || userPermissions.includes(PERMISSIONS.ROLE.UPDATE);

    if (!hasPermission) {
      return res.status(403).json({
        message: "Forbidden - You don't have permission to update roles",
      } as ApiError);
    }

    const { id } = req.query;
    const { name, titleAr, titleFr } = req.body;

    // Validation
    if (!name) {
      return res.status(400).json({
        message: "Role name is required",
      } as ApiError);
    }

    // Check if role exists
    const role = await Role.findById(id);
    if (!role) {
      return res.status(404).json({
        message: "Role not found",
      } as ApiError);
    }

    // Check if another role has the same name
    const existingRole = await Role.findOne({ name, _id: { $ne: id } });
    if (existingRole) {
      return res.status(400).json({
        message: "A role with this name already exists",
      } as ApiError);
    }

    // Update the role
    const updatedRole = await Role.findByIdAndUpdate(
      id,
      {
        name,
        titleAr,
        titleFr,
      },
      { new: true, runValidators: true },
    );

    return res.status(200).json(updatedRole!);
  } catch (error: any) {
    console.error("Error updating role:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        message: "A role with this name already exists",
      } as ApiError);
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Invalid data",
        errors: error.errors,
      } as any);
    }

    return res.status(400).json({
      message: error.message || "Error updating role",
    } as ApiError);
  }
}

async function handleDelete(
  req: NextApiRequest,
  res: NextApiResponse<{ message: string } | ApiError>,
) {
  try {
    // Get the user session
    const session = await getServerSession(req, res, authOptions);

    // Check if user is authenticated
    if (!session?.user) {
      return res.status(401).json({
        message: "Unauthorized - Please log in",
      } as ApiError);
    }

    const sessionUser = session.user as any;
    const userPermissions = sessionUser.permissions || [];
    const userRoleId = sessionUser.roleId;

    // Fetch user's role to check if it's a super admin role
    const userRole = await (
      await import("@/models/Role")
    ).default.findById(userRoleId);
    const isSuperAdmin =
      userRole && ["root", "super_admin", "admin"].includes(userRole.name);

    // Allow if user is super admin OR has the permission
    const hasPermission =
      isSuperAdmin || userPermissions.includes(PERMISSIONS.ROLE.DELETE);

    if (!hasPermission) {
      return res.status(403).json({
        message: "Forbidden - You don't have permission to delete roles",
      } as ApiError);
    }

    const { id } = req.query;

    // Check if role exists
    const role = await Role.findById(id);
    if (!role) {
      return res.status(404).json({
        message: "Role not found",
      } as ApiError);
    }

    // Check if any users are using this role
    const User = await import("@/models/User");
    const userCount = await User.default.countDocuments({ roleId: id });
    if (userCount > 0) {
      return res.status(400).json({
        message: `Cannot delete role. ${userCount} user(s) are using this role.`,
      } as ApiError);
    }

    // Delete the role
    await Role.findByIdAndDelete(id);

    return res.status(200).json({ message: "Role deleted successfully" });
  } catch (error: any) {
    console.error("Error deleting role:", error);
    return res.status(500).json({
      message: error.message || "Error deleting role",
    } as ApiError);
  }
}

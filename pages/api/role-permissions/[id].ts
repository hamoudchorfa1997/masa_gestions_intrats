import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth";
import dbConnect from "@/lib/db";
import RolePermission from "@/models/RolePermission";
import Role from "@/models/Role";
import { authOptions } from "@/lib/auth/config";
import { PERMISSIONS } from "@/constants/permissions";
import { ApiError } from "@/types/api";
import type { IRolePermission } from "@/models/RolePermission";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  await dbConnect();

  switch (req.method) {
    case "GET":
      return handleGet(req, res);
    case "DELETE":
      return handleDelete(req, res);
    default:
      return res.status(405).json({ message: "Method not allowed" });
  }
}

async function handleGet(
  req: NextApiRequest,
  res: NextApiResponse<IRolePermission | ApiError>,
) {
  try {
    const session = await getServerSession(req, res, authOptions);

    if (!session?.user) {
      return res.status(401).json({
        message: "Unauthorized - Please log in",
      } as ApiError);
    }

    const sessionUser = session.user as any;
    const userPermissions = sessionUser.permissions || [];
    const userRoleId = sessionUser.roleId;

    const userRole = await Role.findById(userRoleId);
    const isSuperAdmin =
      userRole && ["root", "super_admin", "admin"].includes(userRole.name);

    const hasPermission =
      isSuperAdmin || userPermissions.includes(PERMISSIONS.ROLE.READ);

    if (!hasPermission) {
      return res.status(403).json({
        message: "Forbidden - You don't have the required permissions",
      } as ApiError);
    }

    const { id } = req.query;

    const rolePermission = await RolePermission.findById(id)
      .populate("roleId", "name")
      .populate("assignedBy", "email");

    if (!rolePermission) {
      return res.status(404).json({
        message: "Role permission not found",
      } as ApiError);
    }

    return res.status(200).json(rolePermission);
  } catch (error) {
    console.error("Error fetching role permission:", error);
    return res.status(500).json({
      message: "Internal server error",
    } as ApiError);
  }
}

async function handleDelete(
  req: NextApiRequest,
  res: NextApiResponse<{ message: string } | ApiError>,
) {
  try {
    const session = await getServerSession(req, res, authOptions);

    if (!session?.user) {
      return res.status(401).json({
        message: "Unauthorized - Please log in",
      } as ApiError);
    }

    const sessionUser = session.user as any;
    const userPermissions = sessionUser.permissions || [];
    const userRoleId = sessionUser.roleId;

    const userRole = await Role.findById(userRoleId);
    const isSuperAdmin =
      userRole && ["root", "super_admin", "admin"].includes(userRole.name);

    const hasPermission =
      isSuperAdmin || userPermissions.includes(PERMISSIONS.ROLE.UPDATE);

    if (!hasPermission) {
      return res.status(403).json({
        message: "Forbidden - You don't have permission to remove permissions",
      } as ApiError);
    }

    const { id } = req.query;

    const rolePermission = await RolePermission.findById(id);

    if (!rolePermission) {
      return res.status(404).json({
        message: "Role permission not found",
      } as ApiError);
    }

    await RolePermission.deleteOne({ _id: id });

    return res.status(200).json({
      message: "Permission removed successfully",
    });
  } catch (error) {
    console.error("Error deleting role permission:", error);
    return res.status(500).json({
      message: "Internal server error",
    } as ApiError);
  }
}

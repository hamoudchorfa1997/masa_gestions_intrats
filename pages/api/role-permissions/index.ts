import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth";
import dbConnect from "@/lib/db";
import RolePermission from "@/models/RolePermission";
import Role from "@/models/Role";
import { authOptions } from "@/lib/auth/config";
import { PERMISSIONS } from "@/constants/permissions";
import { PaginatedResponse, ApiError } from "@/types/api";
import type { IRolePermission } from "@/models/RolePermission";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  await dbConnect();

  switch (req.method) {
    case "GET":
      return handleGet(req, res);
    case "POST":
      return handlePost(req, res);
    default:
      return res.status(405).json({ message: "Method not allowed" });
  }
}

async function handleGet(
  req: NextApiRequest,
  res: NextApiResponse<
    PaginatedResponse<IRolePermission> | IRolePermission[] | ApiError
  >,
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

    const { roleId, page, limit } = req.query;

    if (roleId) {
      if (page && limit) {
        const pageNum = Number(page) || 1;
        const limitNum = Number(limit) || 10;

        const total = await RolePermission.countDocuments({
          roleId: roleId as string,
        });
        const data = await RolePermission.find({
          roleId: roleId as string,
        })
          .populate("roleId", "name")
          .populate("assignedBy", "email")
          .limit(limitNum)
          .skip((pageNum - 1) * limitNum)
          .sort({ createdAt: -1 });

        return res.status(200).json({
          data,
          pagination: {
            page: pageNum,
            limit: limitNum,
            total,
            totalPages: Math.ceil(total / limitNum),
          },
        });
      }

      const permissions = await RolePermission.find({
        roleId: roleId as string,
      })
        .populate("roleId", "name")
        .populate("assignedBy", "email")
        .sort({ createdAt: -1 });

      return res.status(200).json(permissions);
    }

    const allPermissions = await RolePermission.find()
      .populate("roleId", "name")
      .populate("assignedBy", "email")
      .sort({ createdAt: -1 });

    return res.status(200).json(allPermissions);
  } catch (error) {
    console.error("Error fetching role permissions:", error);
    return res.status(500).json({
      message: "Internal server error",
    } as ApiError);
  }
}

async function handlePost(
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
      isSuperAdmin || userPermissions.includes(PERMISSIONS.ROLE.UPDATE);

    if (!hasPermission) {
      return res.status(403).json({
        message: "Forbidden - You don't have permission to assign permissions",
      } as ApiError);
    }

    const { roleId, permission } = req.body;

    if (!roleId || !permission) {
      return res.status(400).json({
        message: "Role ID and permission are required",
      } as ApiError);
    }

    // Verify role exists
    const role = await Role.findById(roleId);
    if (!role) {
      return res.status(404).json({
        message: "Role not found",
      } as ApiError);
    }

    // Check if permission already exists for this role
    const existingPermission = await RolePermission.findOne({
      roleId,
      permission,
    });

    if (existingPermission) {
      return res.status(400).json({
        message: "This permission is already assigned to this role",
      } as ApiError);
    }

    const rolePermission = await RolePermission.create({
      roleId,
      permission,
      assignedAt: new Date(),
      assignedBy: sessionUser.id,
    });

    const populatedRolePermission = await RolePermission.findById(
      rolePermission._id,
    )
      .populate("roleId", "name")
      .populate("assignedBy", "email");

    if (!populatedRolePermission) {
      return res.status(500).json({
        message: "Error fetching created permission",
      } as ApiError);
    }

    return res.status(201).json(populatedRolePermission);
  } catch (error: any) {
    console.error("Error creating role permission:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        message: "This permission is already assigned to this role",
      } as ApiError);
    }

    return res.status(400).json({
      message: error.message || "Error assigning permission",
    } as ApiError);
  }
}

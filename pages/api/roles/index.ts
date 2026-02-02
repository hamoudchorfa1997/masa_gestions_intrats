import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth";
import dbConnect from "@/lib/db";
import Role from "@/models/Role";
import { IRole } from "@/models/Role";
import { authOptions } from "@/lib/auth/config";
import { PERMISSIONS } from "@/constants/permissions";
import { PaginatedResponse, ApiError } from "@/types/api";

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
  res: NextApiResponse<PaginatedResponse<IRole> | IRole[] | ApiError>,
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

    const { page, limit, search } = req.query;

    // If pagination params are provided, return paginated response
    if (page && limit) {
      const pageNum = Number(page) || 1;
      const limitNum = Number(limit) || 10;

      // Build search query
      const query = search
        ? {
            $or: [
              { name: new RegExp(search as string, "i") },
              { titleAr: new RegExp(search as string, "i") },
              { titleFr: new RegExp(search as string, "i") },
            ],
          }
        : {};

      const total = await Role.countDocuments(query);
      const data = await Role.find(query)
        .limit(limitNum)
        .skip((pageNum - 1) * limitNum)
        .sort({ name: 1 });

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

    // Otherwise return all roles
    const roles = await Role.find().sort({ name: 1 });
    return res.status(200).json(roles);
  } catch (error) {
    console.error("Error fetching roles:", error);
    return res.status(500).json({
      message: "Internal server error",
    } as ApiError);
  }
}

async function handlePost(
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
      isSuperAdmin || userPermissions.includes(PERMISSIONS.ROLE.CREATE);

    if (!hasPermission) {
      return res.status(403).json({
        message: "Forbidden - You don't have permission to create roles",
      } as ApiError);
    }

    const { name, titleAr, titleFr } = req.body;

    // Validation
    if (!name) {
      return res.status(400).json({
        message: "Role name is required",
      } as ApiError);
    }

    // Check if role already exists
    const existingRole = await Role.findOne({ name });
    if (existingRole) {
      return res.status(400).json({
        message: "A role with this name already exists",
      } as ApiError);
    }

    // Create the role
    const role = await Role.create({
      name,
      titleAr,
      titleFr,
    });

    return res.status(201).json(role);
  } catch (error: any) {
    console.error("Error creating role:", error);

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
      message: error.message || "Error creating role",
    } as ApiError);
  }
}

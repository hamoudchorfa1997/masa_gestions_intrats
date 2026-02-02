import type { NextApiRequest, NextApiResponse } from "next";
import { hash } from "bcryptjs";
import { getServerSession } from "next-auth";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import RolePermission from "@/models/RolePermission";
import Institution from "@/models/Institution";
import { PaginatedResponse, ApiError } from "@/types/api";
import { IUser } from "@/models";
import { authOptions } from "@/lib/auth/config";
import { PERMISSIONS } from "@/constants/permissions";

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
  res: NextApiResponse<PaginatedResponse<IUser> | ApiError>,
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

    // Fetch user's role to check if it's a super admin role
    const Role = (await import("@/models/Role")).default;
    const userRole = await Role.findById(sessionUser.roleId);
    const isSuperAdmin =
      userRole && ["root", "super_admin", "admin"].includes(userRole.name);

    // Check if user has required permission
    const hasPermission =
      userPermissions.includes(PERMISSIONS.USER.READ) || isSuperAdmin;

    if (!hasPermission) {
      return res.status(403).json({
        message: "Forbidden - You don't have the required permissions",
      } as ApiError);
    }

    const { page = "1", limit = "10", search = "" } = req.query;
    const pageNum = Math.max(1, parseInt(page as string) || 1);
    const limitNum = Math.max(
      1,
      Math.min(100, parseInt(limit as string) || 10),
    );
    const searchStr = (search as string)?.trim() || "";

    // Build search query
    const query = searchStr
      ? {
          $or: [
            { fullName: new RegExp(searchStr, "i") },
            { userName: new RegExp(searchStr, "i") },
            { email: new RegExp(searchStr, "i") },
          ],
        }
      : {};

    // Fetch total count
    const total = await User.countDocuments(query);

    // Fetch users
    const users = await User.find(query)
      .limit(limitNum)
      .skip((pageNum - 1) * limitNum)
      .sort({ createdAt: -1 })
      .populate("roleId", "name _id")
      .lean();

    // Get all role IDs from users for batch fetch
    const roleIds = Array.from(
      new Set(users.map((u: any) => u.roleId?._id?.toString()).filter(Boolean)),
    );

    // Batch fetch all permissions for these roles
    const permissionsMap: Record<string, string[]> = {};
    if (roleIds.length > 0) {
      const permissions = await RolePermission.find({
        roleId: { $in: roleIds },
      })
        .select("roleId permission")
        .lean();

      // Group permissions by roleId
      permissions.forEach((p: any) => {
        const roleIdStr = p.roleId.toString();
        if (!permissionsMap[roleIdStr]) {
          permissionsMap[roleIdStr] = [];
        }
        permissionsMap[roleIdStr].push(p.permission);
      });
    }

    // Attach permissions to each user
    const data = users.map((user: any) => {
      const roleIdStr = user.roleId?._id?.toString();
      return {
        ...user,
        permissions: roleIdStr ? permissionsMap[roleIdStr] || [] : [],
      };
    });

    return res.status(200).json({
      data,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    // Log more details about the error
    if (error instanceof Error) {
      console.error("Error details:", {
        message: error.message,
        stack: error.stack,
      });
    }
    return res.status(500).json({
      message: "Internal server error",
    } as ApiError);
  }
}

async function handlePost(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Get the user session
    const session = await getServerSession(req, res, authOptions);

    // Check if user is authenticated
    if (!session?.user) {
      return res.status(401).json({ message: "Unauthorized - Please log in" });
    }

    const sessionUser = session.user as any;
    const userPermissions = sessionUser.permissions || [];

    // Fetch user's role to check if it's a super admin role
    const userRole = await (
      await import("@/models/Role")
    ).default.findById(sessionUser.roleId);
    const isSuperAdmin =
      userRole && ["root", "super_admin", "admin"].includes(userRole.name);

    // Check if user has required permission to create users
    const hasPermission =
      userPermissions.includes(PERMISSIONS.USER.CREATE) || isSuperAdmin;

    if (!hasPermission) {
      return res.status(403).json({
        message: "Forbidden - You don't have permission to create users",
      });
    }

    const { password, ...userData } = req.body;

    // Validation du mot de passe
    if (!password || password.length < 7) {
      return res.status(400).json({
        message: "Le mot de passe doit contenir au moins 7 caractères",
      });
    }

    // Hasher le mot de passe
    const hashedPassword = await hash(password, 12);

    // Créer l'utilisateur avec le mot de passe hashé
    const user = await User.create({
      ...userData,
      password: hashedPassword,
    });

    // Retourner l'utilisateur sans le mot de passe
    const userResponse = user.toObject();
    delete userResponse.password;

    return res.status(201).json(userResponse);
  } catch (error: any) {
    console.error("Error creating user:", error);

    if (error.code === 11000) {
      // Déterminer quel champ est en double
      const field = Object.keys(error.keyPattern)[0];
      const fieldNames: Record<string, string> = {
        email: "email",
        userName: "nom d'utilisateur",
      };

      return res.status(400).json({
        message: `Un utilisateur avec ce ${fieldNames[field] || "champ"} existe déjà`,
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Données invalides",
        errors: error.errors,
      });
    }

    return res.status(400).json({
      message: error.message || "Erreur lors de la création de l'utilisateur",
    });
  }
}

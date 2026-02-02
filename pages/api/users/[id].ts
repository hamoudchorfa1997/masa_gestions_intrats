import type { NextApiRequest, NextApiResponse } from "next";
import { hash } from "bcryptjs";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import RolePermission from "@/models/RolePermission";
import "@/models/Role"; // Import to register the model
import "@/models/Institution"; // Import to register the model
import { IUser } from "@/models";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  await dbConnect();

  const { id } = req.query;

  if (!id || typeof id !== "string") {
    return res.status(400).json({ message: "ID invalide" });
  }

  switch (req.method) {
    case "GET":
      return handleGetOne(id, res);
    case "PUT":
      return handlePut(id, req, res);
    case "DELETE":
      return handleDelete(id, res);
    default:
      return res.status(405).json({ message: "Method not allowed" });
  }
}

async function handleGetOne(id: string, res: NextApiResponse) {
  try {
    const user = await User.findById(id)
      .populate("roleId", "name")
      .populate("institutionId", "name");

    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    // Fetch permissions for this role
    const permissions = await RolePermission.find({
      roleId: user.roleId._id,
    }).select("permission");

    // Add permissions to the response
    const userWithPermissions = user.toObject();
    (userWithPermissions as any).permissions = permissions.map(
      (p) => p.permission,
    );

    return res.status(200).json(userWithPermissions);
  } catch (error) {
    console.error("Error fetching user:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

async function handlePut(
  id: string,
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    const { password, ...userData } = req.body;

    // Si un nouveau mot de passe est fourni, le hasher
    if (password) {
      if (password.length < 6) {
        return res.status(400).json({
          message: "Le mot de passe doit contenir au moins 6 caractères",
        });
      }
      userData.password = await hash(password, 12);
    }

    const user = await User.findByIdAndUpdate(id, userData, {
      new: true,
      runValidators: true,
    });

    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    // Retourner l'utilisateur sans le mot de passe
    const userResponse = user.toObject();
    delete userResponse.password;

    return res.status(200).json(userResponse);
  } catch (error: any) {
    console.error("Error updating user:", error);

    if (error.code === 11000) {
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
      message:
        error.message || "Erreur lors de la mise à jour de l'utilisateur",
    });
  }
}

async function handleDelete(id: string, res: NextApiResponse) {
  try {
    const user = await User.findByIdAndDelete(id);

    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    return res.status(200).json({
      message: "Utilisateur supprimé avec succès",
      deletedUser: {
        id: user._id,
        userName: user.userName,
      },
    });
  } catch (error) {
    console.error("Error deleting user:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

import type { NextApiRequest, NextApiResponse } from "next";
import { hash } from "bcryptjs";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import "@/models/Role"; // Import to register the model
import "@/models/Institution"; // Import to register the model
import { PaginatedResponse } from "@/types/api";
import { IUser } from "@/models";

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
  res: NextApiResponse<PaginatedResponse<IUser>>,
) {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;

    // Build search query
    const query = search
      ? {
          $or: [
            { fullName: new RegExp(search as string, "i") },
            { userName: new RegExp(search as string, "i") },
            { email: new RegExp(search as string, "i") },
          ],
        }
      : {};

    const total = await User.countDocuments(query);
    const data = await User.find(query)
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort({ createdAt: -1 })
      .populate("roleId", "name") // Optionnel: peupler le role
      .populate("institutionId", "name"); // Optionnel: peupler l'institution

    return res.status(200).json({
      data,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    return res.status(500).json({
      message: "Internal server error",
      data: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
    } as any);
  }
}

async function handlePost(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { password, ...userData } = req.body;

    // Validation du mot de passe
    if (!password || password.length < 6) {
      return res.status(400).json({
        message: "Le mot de passe doit contenir au moins 6 caractères",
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

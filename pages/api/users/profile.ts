import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import "@/models/Role"; // Import to register the model
import "@/models/Institution"; // Import to register the model
import { hash } from "bcryptjs";
import { authOptions } from "@/lib/auth/config";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  await dbConnect();

  if (req.method === "GET") {
    return handleGet(req, res);
  } else if (req.method === "PUT") {
    return handlePut(req, res);
  } else {
    return res.status(405).json({ message: "Method not allowed" });
  }
}

async function handleGet(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getServerSession(req, res, authOptions);

    if (!session || !session.user?.email) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await User.findOne({ email: session.user.email })
      .populate("roleId", "name")
      .populate("institutionId", "name");

    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    // Return user without password
    const userResponse = user.toObject();
    delete userResponse.password;

    return res.status(200).json(userResponse);
  } catch (error) {
    console.error("Error fetching profile:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

async function handlePut(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getServerSession(req, res, authOptions);

    if (!session || !session.user?.email) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await User.findOne({ email: session.user.email });

    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    const { password, ...userData } = req.body;

    // If a new password is provided, hash it
    if (password) {
      if (password.length < 6) {
        return res.status(400).json({
          message: "Le mot de passe doit contenir au moins 6 caractères",
        });
      }
      userData.password = await hash(password, 12);
    }

    // Update the user
    Object.assign(user, userData);
    await user.save();

    // Fetch updated user with populated fields
    const populatedUser = await User.findById(user._id)
      .populate("roleId", "name")
      .populate("institutionId", "name");

    if (!populatedUser) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    // Return updated user without password
    const userResponse = populatedUser.toObject();
    delete userResponse.password;

    return res.status(200).json(userResponse);
  } catch (error: any) {
    console.error("Error updating profile:", error);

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

    return res.status(500).json({
      message: error.message || "Erreur lors de la mise à jour du profil",
    });
  }
}

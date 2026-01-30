import type { NextApiRequest, NextApiResponse } from "next";
import { getSession } from "next-auth/react";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import "@/models/Role"; // Import to register the model
import "@/models/Institution"; // Import to register the model

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  await dbConnect();

  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    const session = await getSession({ req });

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

import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Reconciliation from "@/models/Reconciliation";
import { getServerSession } from "next-auth";
import { Types } from "mongoose";
import { authOptions } from "@/lib/auth/config";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Méthode non autorisée" });
  }

  // const session = await getServerSession(req, res, {});
  // if (!session?.user?.id) {
  //   return res.status(401).json({ message: "Non authentifié" });
  // }
  const session = await getServerSession(req, res, authOptions);

  await dbConnect();

  try {
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: "IDs invalides" });
    }

    const objectIds = ids.map((id) => new Types.ObjectId(id));

    const result = await Reconciliation.updateMany(
      {
        _id: { $in: objectIds },
        isValidated: false,
      },
      {
        $set: {
          isValidated: true,
          validatedBy: session?.user.id
            ? new Types.ObjectId(session.user.id)
            : undefined,
          validatedAt: new Date(),
        },
      },
    );

    return res.status(200).json({
      success: true,
      validated: result.modifiedCount,
      message:
        result.modifiedCount === 0
          ? "Aucun rapprochement à valider"
          : "Rapprochements validés avec succès",
    });
  } catch (error: any) {
    console.error("Validation error:", error);
    return res.status(500).json({ message: error.message });
  }
}

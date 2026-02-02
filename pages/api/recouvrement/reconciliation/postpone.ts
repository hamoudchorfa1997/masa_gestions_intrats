import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Reconciliation from "@/models/Reconciliation";
import { getServerSession } from "next-auth";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Méthode non autorisée" });
  }

  // const session = await getServerSession(req, res, {});

  // if (!session) {
  //   return res.status(401).json({ message: "Non authentifié" });
  // }

  await dbConnect();

  try {
    const { ids, comment } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: "IDs invalides" });
    }

    // Update reconciliations with postpone comment
    const result = await Reconciliation.updateMany(
      {
        _id: { $in: ids },
        isValidated: false,
      },
      {
        $set: {
          comment: comment || "Reporté pour traitement ultérieur",
        },
      },
    );

    return res.status(200).json({
      success: true,
      message: "Rapprochements reportés avec succès",
      postponed: result.modifiedCount,
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
}

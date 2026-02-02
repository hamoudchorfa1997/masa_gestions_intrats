import "@/models";
import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Reconciliation from "@/models/Reconciliation";

import { getServerSession } from "next-auth";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  // const session = await getServerSession(req, res, {});

  // if (!session) {
  //   return res.status(401).json({ message: "Non authentifié" });
  // }

  const { id } = req.query;

  await dbConnect();

  if (req.method === "GET") {
    try {
      const reconciliation = await Reconciliation.findById(id)
        .populate({
          path: "saleId",
          populate: {
            path: "autorisationAchatId",
            populate: { path: "beneficiaireId" },
          },
        })
        .populate("bankTransactionId")
        .populate("validatedBy", "fullName");

      if (!reconciliation) {
        return res.status(404).json({ message: "Réconciliation non trouvée" });
      }
      console.log("Reconciliation fetched:", reconciliation);
      return res.status(200).json(reconciliation);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  }

  if (req.method === "PUT") {
    try {
      const reconciliation = await Reconciliation.findByIdAndUpdate(
        id,
        req.body,
        { new: true, runValidators: true },
      );

      if (!reconciliation) {
        return res.status(404).json({ message: "Réconciliation non trouvée" });
      }

      return res.status(200).json(reconciliation);
    } catch (error: any) {
      return res.status(400).json({ message: error.message });
    }
  }

  if (req.method === "DELETE") {
    try {
      const reconciliation = await Reconciliation.findByIdAndDelete(id);

      if (!reconciliation) {
        return res.status(404).json({ message: "Réconciliation non trouvée" });
      }

      return res.status(200).json({ message: "Réconciliation supprimée" });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  }

  return res.status(405).json({ message: "Méthode non autorisée" });
}

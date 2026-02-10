import "@/models";
import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Reconciliation from "@/models/Reconciliation";
import Sale from "@/models/Sale";
import AutorisationAchat from "@/models/AutorisationAchat";
import { getServerSession } from "next-auth";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  await dbConnect();

  if (req.method === "GET") {
    try {
      const { page = 1, limit = 10, status, search, campaignId } = req.query;

      const query: any = {};

      if (status && status !== "ALL") {
        query.status = status;
      }

      if (search) {
        query.invoiceNumber = { $regex: search, $options: "i" };
      }

      // Filter by campaign if provided
      if (campaignId) {
        // First get all sales for this campaign
        const autorisations = await AutorisationAchat.find({
          campaignId: campaignId,
        }).select("_id");

        const autorisationIds = autorisations.map((a) => a._id);

        const sales = await Sale.find({
          autorisationAchatId: { $in: autorisationIds },
        }).select("_id");

        const saleIds = sales.map((s) => s._id);

        // Include both:
        // 1. Reconciliations with saleId in this campaign
        // 2. Unmatched bank transactions (no saleId, status = UNMATCHED_BANK_TRANSACTION)
        query.$or = [
          { saleId: { $in: saleIds } },
          {
            saleId: { $exists: false },
            status: "UNMATCHED_BANK_TRANSACTION",
          },
        ];
      }

      const reconciliations = await Reconciliation.find(query)
        .populate({
          path: "saleId",
          populate: {
            path: "autorisationAchatId",
            populate: {
              path: "beneficiaireId",
            },
          },
        })

        .populate("bankTransactionId")
        .populate("validatedBy", "fullName")
        .sort({ createdAt: -1 })
        .limit(Number(limit))
        .skip((Number(page) - 1) * Number(limit));

      const total = await Reconciliation.countDocuments(query);

      return res.status(200).json({
        reconciliations,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          pages: Math.ceil(total / Number(limit)),
        },
      });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  }

  if (req.method === "POST") {
    try {
      const reconciliation = await Reconciliation.create(req.body);
      return res.status(201).json(reconciliation);
    } catch (error: any) {
      return res.status(400).json({ message: error.message });
    }
  }

  return res.status(405).json({ message: "Méthode non autorisée" });
}

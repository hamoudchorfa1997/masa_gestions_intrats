import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import BankTransaction from "@/models/BankTransaction";
import { getServerSession } from "next-auth";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  // const session = await getServerSession(req, res, {});

  // if (!session) {
  //   return res.status(401).json({ message: "Non authentifié" });
  // }

  await dbConnect();

  if (req.method === "GET") {
    try {
      const { page = 1, limit = 10, status, search } = req.query;

      const query: any = {};

      if (search) {
        query.$or = [
          { reference: { $regex: search, $options: "i" } },
          { invoiceNumber: { $regex: search, $options: "i" } },
        ];
      }

      const transactions = await BankTransaction.find(query)
        .sort({ paidAt: -1 })
        .limit(Number(limit))
        .skip((Number(page) - 1) * Number(limit));

      const total = await BankTransaction.countDocuments(query);

      return res.status(200).json({
        transactions,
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
      const transaction = await BankTransaction.create(req.body);
      return res.status(201).json(transaction);
    } catch (error: any) {
      return res.status(400).json({ message: error.message });
    }
  }

  return res.status(405).json({ message: "Méthode non autorisée" });
}

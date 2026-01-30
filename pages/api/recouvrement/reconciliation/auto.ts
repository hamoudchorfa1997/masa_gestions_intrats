import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Reconciliation from "@/models/Reconciliation";
import Sale from "@/models/Sale";
import BankTransaction from "@/models/BankTransaction";
import { getServerSession } from "next-auth";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Méthode non autorisée" });
  }

  //   const session = await getServerSession(req, res, {});

  //   if (!session) {
  //     return res.status(401).json({ message: "Non authentifié" });
  //   }

  await dbConnect();

  try {
    // Get all sales that don't have reconciliation yet
    const sales = await Sale.find({
      _id: {
        $nin: await Reconciliation.find().distinct("saleId"),
      },
    });
    console.log("Sales to reconcile:", sales);

    // Get all unmatched bank transactions
    const transactions = await BankTransaction.find({
      _id: {
        $nin: await Reconciliation.find().distinct("bankTransactionId"),
      },
    });
    console.log(
      "Bank transactions available for reconciliation:",
      transactions,
    );
    const matched: any[] = [];
    const unmatched: any[] = [];

    for (const sale of sales) {
      const totalPaid = sale.payments.reduce(
        (sum: number, payment: { paidAmount: number }) =>
          sum + payment.paidAmount,
        0,
      );

      // Try to find matching transaction by invoice number
      let transaction = transactions.find(
        (t) => t.invoiceNumber === sale.invoiceNumber,
      );
console.log("Matching transaction for sale", sale.invoiceNumber, ":", transaction);
      // If not found by invoice, try to match by amount and date (within 3 days)
      if (!transaction) {
        transaction = transactions.find((t) => {
          const dateDiff = Math.abs(
            new Date(t.paidAt).getTime() - new Date(sale.soldAt).getTime(),
          );
          const daysDiff = dateDiff / (1000 * 60 * 60 * 24);
          return Math.abs(t.amount - totalPaid) < 0.01 && daysDiff <= 3;
        });
      }

      const paidAmount = transaction?.amount || totalPaid;
      const difference = paidAmount - sale.totalAmount;

      let status: "MATCHED" | "UNDERPAID" | "OVERPAID" | "UNPAID";
      if (Math.abs(difference) < 0.01) {
        status = "MATCHED";
      } else if (difference < 0) {
        status = "UNDERPAID";
      } else if (difference > 0) {
        status = "OVERPAID";
      } else {
        status = "UNPAID";
      }

      const reconciliation = {
        saleId: sale._id,
        bankTransactionId: transaction?._id,
        invoiceNumber: sale.invoiceNumber,
        expectedAmount: sale.totalAmount,
        paidAmount,
        difference,
        status,
      };

      try {
        const created = await Reconciliation.create(reconciliation);
        matched.push(created);
      } catch (error) {
        unmatched.push({ sale, error });
      }
    }

    return res.status(200).json({
      success: true,
      matched: matched.length,
      unmatched: unmatched.length,
      details: {
        matched: matched.slice(0, 10),
        unmatched: unmatched.slice(0, 10),
      },
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
}

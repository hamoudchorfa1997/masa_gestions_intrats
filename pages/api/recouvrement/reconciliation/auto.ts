// import type { NextApiRequest, NextApiResponse } from "next";
// import dbConnect from "@/lib/db";
// import Reconciliation from "@/models/Reconciliation";
// import Sale from "@/models/Sale";
// import BankTransaction from "@/models/BankTransaction";
// import { getServerSession } from "next-auth";

// export default async function handler(
//   req: NextApiRequest,
//   res: NextApiResponse,
// ) {
//   if (req.method !== "POST") {
//     return res.status(405).json({ message: "Méthode non autorisée" });
//   }

//   //   const session = await getServerSession(req, res, {});

//   //   if (!session) {
//   //     return res.status(401).json({ message: "Non authentifié" });
//   //   }

//   await dbConnect();

//   try {
//     // Get all sales (including those already reconciled but not validated)
//     const allSales = await Sale.find();

//     // Get already reconciled sale IDs (validated ones should not be re-reconciled)
//     const validatedReconciliations = await Reconciliation.find({
//       isValidated: true,
//     });
//     const validatedSaleIds = validatedReconciliations
//       .filter((r) => r.saleId)
//       .map((r) => r.saleId.toString());

//     // Sales to process (exclude validated ones)
//     const sales = allSales.filter(
//       (sale) => !validatedSaleIds.includes(sale._id.toString()),
//     );

//     // Get all bank transactions
//     const allTransactions = await BankTransaction.find();

//     // Get already used transaction IDs (validated ones)
//     const usedTransactionIds = validatedReconciliations
//       .filter((r) => r.bankTransactionId)
//       .map((r) => r.bankTransactionId!.toString());

//     // Available transactions (exclude validated ones)
//     const availableTransactions = allTransactions.filter(
//       (t) => !usedTransactionIds.includes(t._id.toString()),
//     );

//     const reconciliations: any[] = [];
//     const usedTransactionIdsInThisRun = new Set<string>();

//     // Delete previous non-validated reconciliations to recreate them
//     await Reconciliation.deleteMany({ isValidated: false });

//     // CASE 1: Process each sale
//     for (const sale of sales) {
//       const totalPaid = sale.payments.reduce(
//         (sum: number, payment: { paidAmount: number }) =>
//           sum + payment.paidAmount,
//         0,
//       );

//       // Try to find matching transaction by invoice number
//       let transaction = availableTransactions.find(
//         (t) =>
//           t.invoiceNumber === sale.invoiceNumber &&
//           !usedTransactionIdsInThisRun.has(t._id.toString()),
//       );

//       // If not found by invoice, try to match by amount and date (within 3 days)
//       if (!transaction) {
//         transaction = availableTransactions.find((t) => {
//           if (usedTransactionIdsInThisRun.has(t._id.toString())) return false;

//           const dateDiff = Math.abs(
//             new Date(t.paidAt).getTime() - new Date(sale.soldAt).getTime(),
//           );
//           const daysDiff = dateDiff / (1000 * 60 * 60 * 24);
//           return Math.abs(t.amount - sale.totalAmount) < 0.01 && daysDiff <= 3;
//         });
//       }

//       const paidAmount = transaction?.amount || totalPaid;
//       const difference = paidAmount - sale.totalAmount;

//       let status:
//         | "MATCHED"
//         | "UNDERPAID"
//         | "OVERPAID"
//         | "PARTIALLY_PAID"
//         | "UNPAID";

//       if (!transaction && totalPaid === 0) {
//         // No bank transaction and no payment
//         status = "UNPAID";
//       } else if (
//         !transaction &&
//         totalPaid > 0 &&
//         totalPaid < sale.totalAmount
//       ) {
//         // Partial payment without bank transaction
//         status = "PARTIALLY_PAID";
//       } else if (Math.abs(difference) < 0.01) {
//         // Exact match
//         status = "MATCHED";
//       } else if (difference < 0) {
//         // Paid less than expected
//         status = totalPaid > 0 ? "PARTIALLY_PAID" : "UNDERPAID";
//       } else {
//         // Paid more than expected
//         status = "OVERPAID";
//       }

//       const reconciliation = {
//         saleId: sale._id,
//         bankTransactionId: transaction?._id,
//         invoiceNumber: sale.invoiceNumber,
//         expectedAmount: sale.totalAmount,
//         paidAmount,
//         difference,
//         status,
//         isValidated: false,
//       };

//       reconciliations.push(reconciliation);

//       if (transaction) {
//         usedTransactionIdsInThisRun.add(transaction._id.toString());
//       }
//     }

//     // CASE 2: Process unmatched bank transactions
//     const unmatchedTransactions = availableTransactions.filter(
//       (t) => !usedTransactionIdsInThisRun.has(t._id.toString()),
//     );

//     for (const transaction of unmatchedTransactions) {
//       const reconciliation = {
//         saleId: undefined,
//         bankTransactionId: transaction._id,
//         invoiceNumber: transaction.invoiceNumber || undefined,
//         expectedAmount: 0,
//         paidAmount: transaction.amount,
//         difference: transaction.amount,
//         status: "UNMATCHED_BANK_TRANSACTION" as const,
//         isValidated: false,
//         comment:
//           transaction.rawLabel ||
//           `Transaction non rapprochée: ${transaction.reference}`,
//       };

//       reconciliations.push(reconciliation);
//     }

//     // Create all reconciliations
//     const created = await Reconciliation.insertMany(reconciliations);

//     // Calculate statistics
//     const stats = {
//       total: created.length,
//       matched: created.filter((r) => r.status === "MATCHED").length,
//       underpaid: created.filter((r) => r.status === "UNDERPAID").length,
//       overpaid: created.filter((r) => r.status === "OVERPAID").length,
//       partiallyPaid: created.filter((r) => r.status === "PARTIALLY_PAID")
//         .length,
//       unpaid: created.filter((r) => r.status === "UNPAID").length,
//       unmatchedTransactions: created.filter(
//         (r) => r.status === "UNMATCHED_BANK_TRANSACTION",
//       ).length,
//     };

//     return res.status(200).json({
//       success: true,
//       message: "Rapprochement automatique effectué",
//       ...stats,
//       reconciliations: created,
//     });
//   } catch (error: any) {
//     console.error("Auto reconciliation error:", error);
//     return res.status(500).json({ message: error.message });
//   }
// }
import { RAPPROCHEMENT_STATUS } from "@/constants/status";
import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Reconciliation from "@/models/Reconciliation";
import Sale from "@/models/Sale";
import BankTransaction from "@/models/BankTransaction";
import AutorisationAchat from "@/models/AutorisationAchat";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Méthode non autorisée" });
  }

  await dbConnect();

  try {
    const { campaignId } = req.body;

    // Get sales filtered by campaign if campaignId is provided
    let allSales;

    if (campaignId) {
      // First, get all autorisations for this campaign
      const autorisations = await AutorisationAchat.find({
        campaignId: campaignId,
      }).select("_id");

      const autorisationIds = autorisations.map((a) => a._id);

      // Then get sales linked to these autorisations
      allSales = await Sale.find({
        autorisationAchatId: { $in: autorisationIds },
      });
    } else {
      // Get all sales if no campaign filter
      allSales = await Sale.find();
    }

    // Get validated reconciliations (cannot be re-reconciled)
    const validatedReconciliations = await Reconciliation.find({
      isValidated: true,
    });

    const validatedSaleIds = validatedReconciliations
      .filter((r) => r.saleId)
      .map((r) => r.saleId!.toString());

    const validatedTransactionIds = validatedReconciliations
      .filter((r) => r.bankTransactionId)
      .map((r) => r.bankTransactionId!.toString());

    // Sales to process (exclude validated ones)
    const sales = allSales.filter(
      (s) => !validatedSaleIds.includes(s._id.toString()),
    );

    // Available bank transactions (exclude validated ones)
    const allTransactions = await BankTransaction.find();
    const availableTransactions = allTransactions.filter(
      (t) => !validatedTransactionIds.includes(t._id.toString()),
    );

    // Delete previous non-validated reconciliations
    await Reconciliation.deleteMany({ isValidated: false });

    const reconciliations: any[] = [];
    const usedTransactionIds = new Set<string>();

    // STEP 1: Match SALES with BANK TRANSACTIONS

    for (const sale of sales) {
      // Primary matching: by invoiceNumber
      let transaction = availableTransactions.find(
        (t) =>
          t.invoiceNumber &&
          t.invoiceNumber === sale.invoiceNumber &&
          !usedTransactionIds.has(t._id.toString()),
      );

      // Secondary matching: by amount + date proximity (±3 days)
      if (!transaction) {
        transaction = availableTransactions.find((t) => {
          if (usedTransactionIds.has(t._id.toString())) return false;

          const daysDiff =
            Math.abs(
              new Date(t.paidAt).getTime() - new Date(sale.soldAt).getTime(),
            ) /
            (1000 * 60 * 60 * 24);

          // Match if amount is equal and date is within 3 days
          return Math.abs(t.amount - sale.totalAmount) < 0.01 && daysDiff <= 3;
        });
      }

      const expectedAmount = sale.totalAmount;
      const paidAmount = transaction ? transaction.amount : 0;
      const difference = paidAmount - expectedAmount;

      let status: keyof typeof RAPPROCHEMENT_STATUS;

      // Determine status based on comparison
      if (!transaction) {
        status = RAPPROCHEMENT_STATUS.UNPAID;
      } else if (Math.abs(difference) < 0.01) {
        // Exact match
        status = RAPPROCHEMENT_STATUS.MATCHED;
      } else if (paidAmount < expectedAmount) {
        // Paid less than expected
        status = RAPPROCHEMENT_STATUS.PARTIALLY_PAID;
      } else {
        // Paid more than expected
        status = RAPPROCHEMENT_STATUS.OVERPAID;
      }

      reconciliations.push({
        saleId: sale._id,
        bankTransactionId: transaction?._id,
        invoiceNumber: sale.invoiceNumber,
        expectedAmount,
        paidAmount,
        difference,
        status,
        isValidated: false,
      });

      if (transaction) {
        usedTransactionIds.add(transaction._id.toString());
      }
    }

    // STEP 2: Process UNMATCHED BANK TRANSACTIONS

    for (const transaction of availableTransactions) {
      if (usedTransactionIds.has(transaction._id.toString())) continue;

      reconciliations.push({
        saleId: undefined,
        bankTransactionId: transaction._id,
        invoiceNumber: transaction.invoiceNumber,
        expectedAmount: 0,
        paidAmount: transaction.amount,
        difference: transaction.amount,
        status: RAPPROCHEMENT_STATUS.UNMATCHED_BANK_TRANSACTION,
        isValidated: false,
        comment:
          transaction.rawLabel ||
          `Transaction non rapprochée : ${transaction.reference}`,
      });
    }

    // Save all reconciliations
    const created = await Reconciliation.insertMany(reconciliations);

    // Calculate statistics
    const stats = {
      total: created.length,
      matched: created.filter((r) => r.status === RAPPROCHEMENT_STATUS.MATCHED)
        .length,
      underpaid: created.filter(
        (r) => r.status === RAPPROCHEMENT_STATUS.UNDERPAID,
      ).length,
      overpaid: created.filter(
        (r) => r.status === RAPPROCHEMENT_STATUS.OVERPAID,
      ).length,
      partiallyPaid: created.filter(
        (r) => r.status === RAPPROCHEMENT_STATUS.PARTIALLY_PAID,
      ).length,
      unpaid: created.filter((r) => r.status === RAPPROCHEMENT_STATUS.UNPAID)
        .length,
      unmatchedTransactions: created.filter(
        (r) => r.status === RAPPROCHEMENT_STATUS.UNMATCHED_BANK_TRANSACTION,
      ).length,
    };

    return res.status(200).json({
      success: true,
      message: "Rapprochement automatique effectué",
      ...stats,
      reconciliations: created,
    });
  } catch (error: any) {
    console.error("Auto reconciliation error:", error);
    return res.status(500).json({ message: error.message });
  }
}

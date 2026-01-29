import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import BankTransaction from "@/models/BankTransaction";
import formidable from "formidable";
import fs from "fs";
import * as XLSX from "xlsx";

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Méthode non autorisée" });
  }

  // Connect to database first
  await dbConnect();

  try {
    const form = formidable({});
    const [fields, files] = await form.parse(req);

    const file = files.file?.[0];
    if (!file) {
      return res.status(400).json({ message: "Aucun fichier fourni" });
    }

    const transactions: any[] = [];
    const errors: any[] = [];
    const fileName = file.originalFilename || "";
    const isExcel = fileName.endsWith(".xlsx") || fileName.endsWith(".xls");

    // Only support Excel files
    if (!isExcel) {
      return res.status(400).json({
        message: "Seuls les fichiers Excel (.xlsx, .xls) sont acceptés",
      });
    }

    // Parse Excel file
    try {
      const fileBuffer = fs.readFileSync(file.filepath);
      const workbook = XLSX.read(fileBuffer, { type: "buffer" });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json(sheet);

      for (const row of rows) {
        try {
          const transaction = {
            reference: (row as any).reference || (row as any).Reference,
            amount: parseFloat(
              (row as any).amount ||
                (row as any).Amount ||
                (row as any).Montant,
            ),
            paidAt: new Date(
              (row as any).paidAt || (row as any).Date || (row as any).date,
            ),
            source:
              (row as any).source || (row as any).Source || "BANK_TRANSFER",
            invoiceNumber:
              (row as any).invoiceNumber ||
              (row as any)["Numero Facture"] ||
              undefined,
            rawLabel:
              (row as any).label ||
              (row as any).Label ||
              (row as any).Libelle ||
              undefined,
            importedAt: new Date(),
          };

          // Validate required fields
          if (
            !transaction.reference ||
            !transaction.amount ||
            isNaN(transaction.amount)
          ) {
            errors.push({ row, error: "Champs requis manquants ou invalides" });
          } else {
            transactions.push(transaction);
          }
        } catch (error: any) {
          errors.push({ row, error: error.message });
        }
      }
    } catch (error: any) {
      return res.status(400).json({
        message: "Erreur lors de la lecture du fichier Excel",
        error: error.message,
      });
    }

    // Insert valid transactions in batch
    let imported = 0;
    let duplicates = 0;

    // Process in smaller batches to avoid timeout
    const batchSize = 50;
    for (let i = 0; i < transactions.length; i += batchSize) {
      const batch = transactions.slice(i, i + batchSize);

      for (const transaction of batch) {
        try {
          await BankTransaction.create(transaction);
          imported++;
        } catch (error: any) {
          if (error.code === 11000) {
            duplicates++;
          } else {
            errors.push({ transaction, error: error.message });
          }
        }
      }
    }

    return res.status(200).json({
      success: true,
      imported,
      duplicates,
      errors: errors.length,
      errorDetails: errors.slice(0, 10), // Return first 10 errors
    });
  } catch (error: any) {
    console.error("Import error:", error);
    return res.status(500).json({
      message: error.message,
      details: error.stack,
    });
  }
}

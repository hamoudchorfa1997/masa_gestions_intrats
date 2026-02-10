import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import { PaginatedResponse } from "@/types/api";
import { IReception, Reception } from "@/models";
import { LetterOfCredit } from "@/models";
import Ecart from "@/models/Ecart";
import path from "path";
import Stock from "@/models/Stock";
import StockLot from "@/models/StockLot";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  await dbConnect();

  switch (req.method) {
    case "GET":
      return handleGet(req, res);
    case "POST":
      return handlePost(req, res);
    default:
      return res.status(405).json({ message: "Method not allowed" });
  }
}

async function handleGet(
  req: NextApiRequest,
  res: NextApiResponse<PaginatedResponse<IReception>>,
) {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;

    const query = search
      ? {
          $or: [{ receivedAt: new RegExp(search as string, "i") }],
        }
      : {};

    const total = await Reception.countDocuments(query);

    const data = await Reception.aggregate([
      { $match: query },
      {
        $lookup: {
          from: "letterofcredits",
          localField: "letterOfCreditId",
          foreignField: "_id",
          as: "letterOfCredit",
        },
      },
      { $unwind: "$letterOfCredit" },
      {
        $lookup: {
          from: "consultations",
          localField: "letterOfCredit.consultationId",
          foreignField: "_id",
          as: "consultation",
        },
      },
      { $unwind: "$consultation" },
      {
        $lookup: {
          from: "besoins",
          localField: "consultation.besoinsId",
          foreignField: "_id",
          as: "besoin",
        },
      },
      { $unwind: "$besoin" },
      {
        $lookup: {
          from: "campaigns",
          localField: "besoin.campaignId",
          foreignField: "_id",
          as: "campaign",
        },
      },
      { $unwind: "$campaign" },
      {
        $project: {
          _id: 1,
          receivedAt: 1,
          createdAt: 1,
          updatedAt: 1,
          letterOfCreditId: 1,
          "letterOfCredit.bankName": 1,
          "letterOfCredit.openedAt": 1,
          "consultation._id": 1,
          "besoin._id": 1,
          "campaign._id": 1,
          "campaign.name": 1,
        },
      },
      { $skip: (Number(page) - 1) * Number(limit) },
      { $limit: Number(limit) },
    ]);

    return res.status(200).json({
      data,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error("Error fetching receptions:", error);
    return res.status(500).json({
      message: "Internal server error",
      data: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
    } as any);
  }
}

async function handlePost(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session || !session.user.id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    console.log("Creating reception with data:", req.body);
    const { letterOfCreditId, entrepotId } = req.body;
    // 1️⃣ Vérification présence
    if (!letterOfCreditId) {
      return res.status(400).json({ message: "letterOfCreditId is required" });
    }

    // 2️⃣ Vérification existence
    const letterOfCredit = await LetterOfCredit.findById(letterOfCreditId);
    if (!letterOfCredit) {
      return res.status(404).json({ message: "Lettre de crédit non trouvée" });
    }
    // 3️⃣ Vérifier disponibilité
    if (letterOfCredit.isReceived) {
      return res.status(400).json({
        message: "Cette lettre de crédit a déjà été réceptionnée",
      });
    }

    const reception = await Reception.create(req.body);

    const receivedProducts = req.body.receivedProducts || [];
    const createdLots: any[] = [];

    // Mettre a jour le stock des produits reçus avec lot tracking
    // 🔄 Mise à jour du stock et création des lots
    for (const receivedProduct of receivedProducts) {
      const { productId, quantity, qualityStatus } = receivedProduct;

      if (!entrepotId || !productId || !quantity) continue;

      // 1️⃣ Générer un ID de lot unique
      const timestamp = Date.now();
      const random = Math.random().toString(36).substring(7).toUpperCase();
      const lotId = `LOT_${timestamp}_${random}`;

      // 2️⃣ Créer le lot (StockLot)
      const newLot = await StockLot.create({
        lotId,
        entrepotId,
        productId,
        quantity,
        sourceType: "RECEPTION",
        sourceId: reception._id,
        sourceDetails: {
          letterOfCreditId,
          receptionDate: reception.receivedAt || new Date(),
        },
        enteredAt: new Date(),
        qualityStatus: qualityStatus || "GOOD",
      });

      createdLots.push({
        productId,
        lotId,
        quantity,
      });

      // 3️⃣ Mettre à jour le stock agrégé
      const stock = await Stock.findOne({
        entrepotId,
        productId,
      });

      if (stock) {
        // ✅ Stock existant → on additionne
        stock.theoreticalQuantity += quantity;
        stock.actualQuantity += quantity;
        stock.lastUpdatedAt = new Date();
        stock.lastRecalculatedAt = new Date();

        await stock.save();
      } else {
        // 🆕 Nouveau stock
        await Stock.create({
          entrepotId,
          productId,
          theoreticalQuantity: quantity,
          actualQuantity: quantity,
          lastUpdatedAt: new Date(),
          lastVerifiedAt: new Date(),
          lastRecalculatedAt: new Date(),
        });
      }
    }

    // 4️⃣ Mettre à jour la réception avec les lots créés
    reception.createdLots = createdLots;
    await reception.save();

    // 5️⃣ Vérifier les écarts entre BL (lettre de crédit) et PV (réception)
    // Créer un ecart si les quantités ne correspondent pas
    for (const receivedProduct of receivedProducts) {
      const { productId, quantity: actualValue } = receivedProduct;

      // Trouver la quantité attendue dans la lettre de crédit
      const chargedItem = letterOfCredit.chargedQuantity?.find(
        (item) => item.productId.toString() === productId.toString(),
      );

      if (chargedItem) {
        const expectedValue = chargedItem.quantity;

        // Si les quantités ne correspondent pas, créer un écart
        if (expectedValue !== actualValue) {
          const discrepancyValue = Math.abs(expectedValue - actualValue);
          const discrepancyPercentage =
            expectedValue !== 0 ? (discrepancyValue / expectedValue) * 100 : 0;

          const description =
            actualValue > expectedValue
              ? `Réception supérieure à la commande: ${actualValue} reçu vs ${expectedValue} attendu`
              : `Réception inférieure à la commande: ${actualValue} reçu vs ${expectedValue} attendu`;

          await Ecart.create({
            type: "BL_PV",
            referenceDocumentType: "RECEPTION",
            referenceDocumentId: reception._id,
            productId: new mongoose.Types.ObjectId(productId),
            entrepotId: entrepotId
              ? new mongoose.Types.ObjectId(entrepotId)
              : null,
            expectedValue,
            actualValue,
            discrepancyValue,
            discrepancyPercentage,
            description,
            details: `Écart détecté lors de la réception de la lettre de crédit ${letterOfCreditId}`,
            status: "PENDING",
            createdBy: new mongoose.Types.ObjectId(session.user.id),
            status_history: [
              {
                status: "PENDING",
                changedBy: new mongoose.Types.ObjectId(session.user.id),
                changedAt: new Date(),
                reason: "Écart créé automatiquement lors de la réception",
              },
            ],
          });
        }
      }
    }

    // 6️⃣ Mettre à jour la lettre de crédit
    letterOfCredit.isReceived = true;
    await letterOfCredit.save();

    return res.status(201).json(reception);
  } catch (error: any) {
    console.error("Error creating reception:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        message: "Une réception avec cette référence existe déjà",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Données invalides",
        errors: error.errors,
      });
    }

    return res.status(400).json({
      message: error.message || "Erreur lors de la création",
    });
  }
}

import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import { PaginatedResponse } from "@/types/api";
import { IReception, Reception } from "@/models";
import { LetterOfCredit } from "@/models";
import path from "path";
import Stock from "@/models/Stock";
import mongoose from "mongoose";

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

    // Mettre a jour le stock des produits reçus
    // 🔄 Mise à jour du stock
    for (const receivedProduct of receivedProducts) {
      const { productId, quantity } = receivedProduct;

      if (!entrepotId || !productId || !quantity) continue;

      const stock = await Stock.findOne({
        entrepotId,
        productId,
      });

      if (stock) {
        // ✅ Stock existant → on additionne
        stock.theoreticalQuantity += quantity;
        stock.actualQuantity += quantity;
        stock.lastUpdatedAt = new Date();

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
        });
      }
    }

    // 5️⃣ Mettre à jour la lettre de crédit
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

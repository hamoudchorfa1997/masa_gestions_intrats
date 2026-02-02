import type { NextApiRequest, NextApiResponse } from "next";
import mongoose from "mongoose";
import dbConnect from "@/lib/db";

import Stock from "@/models/Stock";
import StockMovement from "@/models/StockMovement";
import { PaginatedResponse } from "@/types/api";
import { IReception } from "@/models";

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

async function handlePost(req: NextApiRequest, res: NextApiResponse) {
  const session = await mongoose.startSession();

  try {
    const { entrepotDepartId, entrepotDestinationId, products, movedAt } =
      req.body;

    if (!entrepotDepartId || !entrepotDestinationId || !products?.length) {
      return res.status(400).json({ message: "Invalid payload" });
    }

    session.startTransaction();

    for (const item of products) {
      const { productId, quantity } = item;

      // 1️⃣ Stock source
      const sourceStock = await Stock.findOne(
        { entrepotId: entrepotDepartId, productId },
        null,
        { session },
      );

      if (!sourceStock) {
        throw new Error("Stock source introuvable");
      }

      if (sourceStock.actualQuantity < quantity) {
        throw new Error("Quantité insuffisante en stock source");
      }

      // 2️⃣ Décrémenter stock source
      sourceStock.actualQuantity -= quantity;
      sourceStock.theoreticalQuantity -= quantity;
      sourceStock.lastUpdatedAt = new Date();

      await sourceStock.save({ session });

      // 3️⃣ Stock destination
      let destinationStock = await Stock.findOne(
        { entrepotId: entrepotDestinationId, productId },
        null,
        { session },
      );

      if (!destinationStock) {
        destinationStock = new Stock({
          entrepotId: entrepotDestinationId,
          productId,
          actualQuantity: quantity,
          theoreticalQuantity: quantity,
          lastUpdatedAt: new Date(),
          lastVerifiedAt: new Date(),
        });
      } else {
        destinationStock.actualQuantity += quantity;
        destinationStock.theoreticalQuantity += quantity;
        destinationStock.lastUpdatedAt = new Date();
      }

      await destinationStock.save({ session });
    }

    // 4️⃣ Enregistrer le mouvement
    const movement = await StockMovement.create(
      [
        {
          entreportDepartId: entrepotDepartId,
          entrepotDestinationId,
          products,
          movedAt: movedAt ? new Date(movedAt) : new Date(),
        },
      ],
      { session },
    );

    await session.commitTransaction();
    session.endSession();

    return res.status(201).json({
      message: "Mouvement de stock effectué avec succès",
      data: movement[0],
    });
  } catch (error: any) {
    await session.abortTransaction();
    session.endSession();

    return res.status(500).json({
      message: "Erreur lors du transfert de stock",
      error: error.message,
    });
  }
}
function handleGet(req: NextApiRequest, res: NextApiResponse) {
  throw new Error("Function not implemented.");
}

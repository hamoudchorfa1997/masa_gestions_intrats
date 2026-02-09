import type { NextApiRequest, NextApiResponse } from "next";
import mongoose from "mongoose";
import dbConnect from "@/lib/db";

import Stock from "@/models/Stock";
import StockLot from "@/models/StockLot";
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
    console.log("req.body", req.body);
    if (!entrepotDepartId || !entrepotDestinationId || !products?.length) {
      return res.status(400).json({ message: "Invalid payload" });
    }

    session.startTransaction();

    const createdLots: any[] = [];
    const processedProducts: any[] = [];

    for (const item of products) {
      const { productId, quantity, allocatedFromLots } = item;
      console.log("Processing product:", item);

      // 1️⃣ Déterminer les lots source automatiquement si non spécifiés
      let lotsToMove = allocatedFromLots || [];

      if (!lotsToMove || lotsToMove.length === 0) {
        // 🔍 Récupérer les lots disponibles (ordre FIFO - plus anciens d'abord)
        const availableLots = await StockLot.find(
          {
            entrepotId: entrepotDepartId,
            productId,
            quantity: { $gt: 0 },
          },
          null,
          { session },
        ).sort({ enteredAt: 1 });

        console.log(
          "Available lots for product",
          productId,
          ":",
          availableLots,
        );

        let remainingQty = quantity;
        for (const lot of availableLots) {
          if (remainingQty <= 0) break;

          const qtyFromThisLot = Math.min(remainingQty, lot.quantity);
          lotsToMove.push({
            lotId: lot.lotId,
            quantityFromLot: qtyFromThisLot,
          });
          remainingQty -= qtyFromThisLot;
        }

        if (remainingQty > 0) {
          throw new Error(
            `Quantité insuffisante en stock source pour le produit ${productId}. Manquant: ${remainingQty}`,
          );
        }
      }

      processedProducts.push({
        productId,
        quantity,
        allocatedFromLots: lotsToMove,
      });

      // 2️⃣ Traiter chaque lot à déplacer et collecter les infos de source
      const sourceLotIds: string[] = [];
      const sourceQualityStatus = new Map<string, string>();
      const sourceExpirationDate = new Map<string, Date>();
      let firstSourceEntrepotId: any = null;

      for (const allocation of lotsToMove) {
        const { lotId, quantityFromLot } = allocation;

        // Récupérer le lot source
        const sourceLot = await StockLot.findOne({ lotId }, null, { session });

        if (!sourceLot) {
          throw new Error(`Lot ${lotId} introuvable`);
        }

        if (sourceLot.quantity < quantityFromLot) {
          throw new Error(
            `Quantité insuffisante dans le lot ${lotId}. Disponible: ${sourceLot.quantity}, Demandé: ${quantityFromLot}`,
          );
        }

        // 3️⃣ Mettre à jour le lot source (réduire la quantité)
        sourceLot.quantity -= quantityFromLot;
        await sourceLot.save({ session });

        // Collecter les IDs des lots source pour tracking de lineage
        if (!sourceLotIds.includes(lotId)) {
          sourceLotIds.push(lotId);
          sourceQualityStatus.set(lotId, sourceLot.qualityStatus || "NORMAL");
          sourceExpirationDate.set(lotId, sourceLot.expirationDate);
        }

        if (!firstSourceEntrepotId) {
          firstSourceEntrepotId = entrepotDepartId;
        }
      }

      // Créer un seul nouveau lot qui combine tous les sources
      // (ou multiple lots si besoin - pour maintenant, combiner en un)
      createdLots.push({
        productId,
        quantity: quantity,
        sourceLotIds: sourceLotIds, // Tous les lots source
        qualityStatus: "NORMAL", // Combiné - pourrait être du plus mauvais
        expirationDate: null, // À revoir selon la logique métier
        fromEntrepotId: firstSourceEntrepotId,
      });

      // 5️⃣ Mettre à jour le stock agrégé source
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

      sourceStock.actualQuantity -= quantity;
      sourceStock.theoreticalQuantity -= quantity;
      sourceStock.lastUpdatedAt = new Date();
      sourceStock.lastRecalculatedAt = new Date();
      console.log("Updated source stock:", sourceStock);
      await sourceStock.save({ session });

      // 6️⃣ Mettre à jour le stock agrégé destination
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
          lastRecalculatedAt: new Date(),
        });
      } else {
        destinationStock.actualQuantity += quantity;
        destinationStock.theoreticalQuantity += quantity;
        destinationStock.lastUpdatedAt = new Date();
        destinationStock.lastRecalculatedAt = new Date();
      }

      console.log("Updated destination stock:", destinationStock);
      await destinationStock.save({ session });
    }

    console.log("Recording stock movement");
    console.log({
      entrepotDepartId,
      entrepotDestinationId,
      products: processedProducts,
      movedAt,
    });

    // 7️⃣ Enregistrer le mouvement avec allocation de lots
    const movement = await StockMovement.create(
      [
        {
          entrepotDepartId: entrepotDepartId,
          entrepotDestinationId,
          products: processedProducts,
          movedAt: movedAt ? new Date(movedAt) : new Date(),
        },
      ],
      { session },
    );

    console.log("Stock movement recorded:", movement);

    // 8️⃣ Créer les nouveaux lots avec la référence du mouvement et le tracking de lineage
    const newLotsToCreate = createdLots.map((lot) => ({
      lotId: `LOT_${Date.now()}_${Math.random().toString(36).substring(7).toUpperCase()}`,
      entrepotId: entrepotDestinationId,
      productId: lot.productId,
      quantity: lot.quantity,
      sourceType: "TRANSFER",
      sourceId: movement[0]._id,
      sourceDetails: {
        fromEntrepotId: lot.fromEntrepotId,
        fromLotIds: lot.sourceLotIds, // Track parent lot IDs for lineage
        receptionDate: new Date(),
      },
      enteredAt: new Date(),
      qualityStatus: lot.qualityStatus,
      expirationDate: lot.expirationDate,
    }));

    console.log("Creating new lots:", newLotsToCreate);
    await StockLot.insertMany(newLotsToCreate, { session });

    await session.commitTransaction();
    session.endSession();

    return res.status(201).json({
      message: "Mouvement de stock effectué avec succès",
      data: movement[0],
    });
  } catch (error: any) {
    await session.abortTransaction();
    session.endSession();

    console.error("Error in move-stock:", error);
    return res.status(500).json({
      message: "Erreur lors du transfert de stock",
      error: error.message || "Une erreur est survenue",
    });
  }
}
function handleGet(req: NextApiRequest, res: NextApiResponse) {
  throw new Error("Function not implemented.");
}

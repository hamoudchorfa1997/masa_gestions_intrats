import StockLot from "@/models/StockLot";
import Stock from "@/models/Stock";
import mongoose from "mongoose";

/**
 * Génère un ID de lot unique
 */
export function generateLotId(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(7).toUpperCase();
  return `LOT_${timestamp}_${random}`;
}

/**
 * Interface pour les informations de lot
 */
export interface LotInfo {
  lotId: string;
  productId: string | mongoose.Types.ObjectId;
  entrepotId: string | mongoose.Types.ObjectId;
  quantity: number;
  sourceType: "RECEPTION" | "TRANSFER" | "RETURN";
  sourceId?: string | mongoose.Types.ObjectId;
  qualityStatus?: string;
  expirationDate?: Date;
  enteredAt?: Date;
}

/**
 * Crée un nouveau lot lors d'une réception
 */
export async function createReceptionLot(
  productId: mongoose.Types.ObjectId,
  entrepotId: mongoose.Types.ObjectId,
  quantity: number,
  receptionId: mongoose.Types.ObjectId,
  qualityStatus: string = "GOOD",
  letterOfCreditId?: mongoose.Types.ObjectId,
  receptionDate?: Date,
  session?: mongoose.ClientSession,
) {
  const lotId = generateLotId();

  const lot = await StockLot.create(
    [
      {
        lotId,
        entrepotId,
        productId,
        quantity,
        sourceType: "RECEPTION",
        sourceId: receptionId,
        sourceDetails: {
          letterOfCreditId,
          receptionDate: receptionDate || new Date(),
        },
        enteredAt: new Date(),
        qualityStatus,
      },
    ],
    session ? { session } : undefined,
  );

  return lot[0];
}

/**
 * Récupère les lots disponibles pour un produit dans un entrepôt (FIFO)
 */
export async function getAvailableLots(
  productId: mongoose.Types.ObjectId,
  entrepotId: mongoose.Types.ObjectId,
  session?: mongoose.ClientSession,
) {
  const query = StockLot.find(
    {
      entrepotId,
      productId,
      quantity: { $gt: 0 },
    },
    null,
    session ? { session } : undefined,
  ).sort({ enteredAt: 1 }); // FIFO - oldest first

  return query.exec();
}

/**
 * Alloue automatiquement les lots nécessaires pour une quantité donnée
 * Retourne les allocations
 */
export async function allocateLots(
  productId: mongoose.Types.ObjectId,
  entrepotId: mongoose.Types.ObjectId,
  requiredQuantity: number,
  session?: mongoose.ClientSession,
): Promise<Array<{ lotId: string; quantityFromLot: number }>> {
  const availableLots = await getAvailableLots(productId, entrepotId, session);

  const allocations: Array<{ lotId: string; quantityFromLot: number }> = [];
  let remainingQty = requiredQuantity;

  for (const lot of availableLots) {
    if (remainingQty <= 0) break;

    const qtyFromThisLot = Math.min(remainingQty, lot.quantity);
    allocations.push({
      lotId: lot.lotId,
      quantityFromLot: qtyFromThisLot,
    });
    remainingQty -= qtyFromThisLot;
  }

  if (remainingQty > 0) {
    throw new Error(
      `Quantité insuffisante en stock. Manquant: ${remainingQty} unités du produit ${productId}`,
    );
  }

  return allocations;
}

/**
 * Décrément les lots source lors d'une allocation
 */
export async function decrementLots(
  allocations: Array<{ lotId: string; quantityFromLot: number }>,
  session?: mongoose.ClientSession,
) {
  for (const allocation of allocations) {
    const lot = await StockLot.findOne({ lotId: allocation.lotId }, null, {
      session,
    });

    if (!lot) {
      throw new Error(`Lot ${allocation.lotId} introuvable`);
    }

    if (lot.quantity < allocation.quantityFromLot) {
      throw new Error(
        `Quantité insuffisante dans le lot ${allocation.lotId}. Disponible: ${lot.quantity}, Demandé: ${allocation.quantityFromLot}`,
      );
    }

    lot.quantity -= allocation.quantityFromLot;
    await lot.save({ session });
  }
}

/**
 * Crée un nouveau lot lors d'un transfert (copie du lot source)
 */
export async function createTransferLot(
  sourceLot: any,
  destinationEntrepotId: mongoose.Types.ObjectId,
  quantityToMove: number,
  movementId: mongoose.Types.ObjectId,
  session?: mongoose.ClientSession,
) {
  const lotId = generateLotId();

  const newLot = await StockLot.create(
    [
      {
        lotId,
        entrepotId: destinationEntrepotId,
        productId: sourceLot.productId,
        quantity: quantityToMove,
        sourceType: "TRANSFER",
        sourceId: movementId,
        sourceDetails: {
          fromEntrepotId: sourceLot.entrepotId,
          receptionDate: new Date(),
        },
        enteredAt: new Date(),
        qualityStatus: sourceLot.qualityStatus,
        expirationDate: sourceLot.expirationDate,
      },
    ],
    session ? { session } : undefined,
  );

  return newLot[0];
}

/**
 * Recalcule le stock agrégé basé sur les lots disponibles
 */
export async function recalculateStock(
  entrepotId: mongoose.Types.ObjectId,
  productId: mongoose.Types.ObjectId,
  session?: mongoose.ClientSession,
) {
  // Calculer la somme des quantités des lots disponibles
  const result = await StockLot.aggregate([
    {
      $match: {
        entrepotId: new mongoose.Types.ObjectId(entrepotId),
        productId: new mongoose.Types.ObjectId(productId),
      },
    },
    {
      $group: {
        _id: null,
        totalQuantity: { $sum: "$quantity" },
      },
    },
  ]);

  const totalQuantity = result.length > 0 ? result[0].totalQuantity : 0;

  // Mettre à jour ou créer le stock
  const stock = await Stock.findOneAndUpdate(
    { entrepotId, productId },
    {
      actualQuantity: totalQuantity,
      theoreticalQuantity: totalQuantity,
      lastRecalculatedAt: new Date(),
      lastUpdatedAt: new Date(),
    },
    { upsert: true, new: true, session },
  );

  return stock;
}

/**
 * Récupère l'historique/traçabilité d'un produit dans un entrepôt
 */
export async function getProductLineage(
  productId: mongoose.Types.ObjectId,
  entrepotId: mongoose.Types.ObjectId,
) {
  const lots = await StockLot.find({
    entrepotId,
    productId,
  })
    .populate("sourceId")
    .sort({ enteredAt: -1 });

  return lots;
}

/**
 * Récupère les détails d'un lot spécifique
 */
export async function getLotDetails(lotId: string) {
  const lot = await StockLot.findOne({ lotId })
    .populate("sourceId")
    .populate("sourceDetails.fromEntrepotId")
    .populate("sourceDetails.letterOfCreditId");

  return lot;
}

/**
 * Récupère tous les lots disponibles (quantité > 0) pour un entrepôt
 */
export async function getAvailableLotsInWarehouse(
  entrepotId: mongoose.Types.ObjectId,
) {
  const lots = await StockLot.find({
    entrepotId,
    quantity: { $gt: 0 },
  })
    .populate("productId")
    .sort({ enteredAt: 1 });

  return lots;
}

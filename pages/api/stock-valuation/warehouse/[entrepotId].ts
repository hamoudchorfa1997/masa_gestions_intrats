import { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import StockLot from "@/models/StockLot";
import Product from "@/models/Product";
import Entrepot from "@/models/Entrepot";
import Reception from "@/models/Reception";
import LetterOfCredit from "@/models/LetterOfCredit";

// Helper function to get unit cost for a lot (same as in index.ts)
async function getLotUnitCost(lot: any): Promise<{
  unitCost: number;
  originalUnitPrice?: number;
  currency?: string;
  exchangeRate?: number;
}> {
  try {
    if (lot.sourceType === "RECEPTION") {
      const reception = await Reception.findById(lot.sourceId)
        .select("letterOfCreditId")
        .lean();

      if (reception?.letterOfCreditId) {
        const letterOfCredit = await LetterOfCredit.findById(
          reception.letterOfCreditId,
        )
          .select("chargedQuantity currency exchangeRateToMRU")
          .lean();

        if (letterOfCredit) {
          const productCharge = letterOfCredit.chargedQuantity?.find(
            (item: any) =>
              item.productId.toString() === lot.productId.toString(),
          );

          if (productCharge?.unitPrice) {
            const originalPrice = productCharge.unitPrice;
            const currency = letterOfCredit.currency || "MRU";
            const exchangeRate = letterOfCredit.exchangeRateToMRU || 1;
            const unitCostInMRU =
              currency === "MRU" ? originalPrice : originalPrice * exchangeRate;

            return {
              unitCost: unitCostInMRU,
              originalUnitPrice: originalPrice,
              currency,
              exchangeRate,
            };
          }
        }
      }
    }
    return { unitCost: 0 };
  } catch (error) {
    console.error("Error getting lot unit cost:", error);
    return { unitCost: 0 };
  }
}

// Calculate valuation for entire warehouse
async function calculateWarehouseValuation(entrepotId: string) {
  const entrepot = await Entrepot.findById(entrepotId).select("name").lean();

  if (!entrepot) {
    throw new Error("Warehouse not found");
  }

  const productsInStock = await StockLot.distinct("productId", {
    entrepotId,
    quantity: { $gt: 0 },
  });

  const productValuations = [];
  let totalQuantity = 0;
  let totalValue = 0;

  for (const productId of productsInStock) {
    const lots = await StockLot.find({
      entrepotId,
      productId,
      quantity: { $gt: 0 },
    })
      .sort({ enteredAt: 1 })
      .populate("productId", "name unit")
      .lean();

    const lotsWithCost = [];
    let productTotalQuantity = 0;
    let productTotalValue = 0;

    for (const lot of lots) {
      const costInfo = await getLotUnitCost(lot);
      const lotValue = lot.quantity * costInfo.unitCost;

      lotsWithCost.push({
        lotId: lot.lotId,
        productId: lot.productId._id.toString(),
        productName: lot.productId.name,
        quantity: lot.quantity,
        unitCost: costInfo.unitCost,
        originalUnitPrice: costInfo.originalUnitPrice,
        currency: costInfo.currency,
        exchangeRate: costInfo.exchangeRate,
        lotValue,
        enteredAt: lot.enteredAt,
        sourceType: lot.sourceType,
      });

      productTotalQuantity += lot.quantity;
      productTotalValue += lotValue;
    }

    productValuations.push({
      productId: productId.toString(),
      productName: lots[0]?.productId?.name || "Unknown",
      productUnit: lots[0]?.productId?.unit || "",
      totalQuantity: productTotalQuantity,
      totalValue: productTotalValue,
      lots: lotsWithCost,
    });

    totalQuantity += productTotalQuantity;
    totalValue += productTotalValue;
  }

  return {
    entrepotId: entrepotId.toString(),
    entrepotName: entrepot.name,
    totalProducts: productValuations.length,
    totalQuantity,
    totalValue,
    products: productValuations,
  };
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const { method, query } = req;
  const { entrepotId } = query;

  await dbConnect();

  switch (method) {
    case "GET":
      try {
        if (!entrepotId || typeof entrepotId !== "string") {
          return res.status(400).json({ error: "Warehouse ID is required" });
        }

        const warehouseValuation =
          await calculateWarehouseValuation(entrepotId);
        res.status(200).json(warehouseValuation);
      } catch (error: any) {
        console.error("Error calculating warehouse valuation:", error);
        res.status(500).json({ error: error.message });
      }
      break;

    default:
      res.setHeader("Allow", ["GET"]);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}

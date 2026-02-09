import { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
// Import models from barrel export to ensure proper registration
import {
  StockLot,
  Entrepot,
  Reception,
  LetterOfCredit,
  Product,
} from "@/models";

interface ILotWithCost {
  lotId: string;
  productId: any;
  quantity: number;
  enteredAt: Date;
  sourceType: string;
  sourceId: any;
  unitCost: number;
  originalUnitPrice?: number;
  currency?: string;
  exchangeRate?: number;
}

// Helper function to get unit cost for a lot
async function getLotUnitCost(lot: any): Promise<{
  unitCost: number;
  originalUnitPrice?: number;
  currency?: string;
  exchangeRate?: number;
}> {
  try {
    // If lot is from RECEPTION, get the unit price from LetterOfCredit
    if (lot.sourceType === "RECEPTION") {
      const reception = await Reception.findById(lot.sourceId)
        .select("letterOfCreditId")
        .lean();
      console.log("Reception for lot:", reception);
      if (reception?.letterOfCreditId) {
        const letterOfCredit = await LetterOfCredit.findById(
          reception.letterOfCreditId,
        )
          .select("chargedQuantity currency exchangeRateToMRU")
          .lean();

        if (letterOfCredit) {
          // Find the matching product in chargedQuantity
          const productCharge = letterOfCredit.chargedQuantity?.find(
            (item: any) =>
              item.productId.toString() === lot.productId.toString(),
          );

          if (productCharge?.unitPrice) {
            const originalPrice = productCharge.unitPrice;
            const currency = letterOfCredit.currency || "MRU";
            const exchangeRate = letterOfCredit.exchangeRateToMRU || 1;

            // Convert to MRU if needed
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

    // Default fallback: use a default cost or 0
    return { unitCost: 0 };
  } catch (error) {
    console.error("Error getting lot unit cost:", error);
    return { unitCost: 0 };
  }
}

// Calculate FIFO valuation for a specific product in a warehouse
async function calculateProductValuation(
  entrepotId: string,
  productId: string,
) {
  // Get all lots for this product in this warehouse, sorted by FIFO (oldest first)
  const lots = await StockLot.find({
    entrepotId,
    productId,
    quantity: { $gt: 0 },
  })
    .sort({ enteredAt: 1 })
    .populate("productId", "name unit")
    .lean();

  const lotsWithCost: ILotWithCost[] = [];
  let totalQuantity = 0;
  let totalValue = 0;

  // Calculate cost for each lot
  for (const lot of lots) {
    const costInfo = await getLotUnitCost(lot);
    const lotValue = lot.quantity * costInfo.unitCost;

    lotsWithCost.push({
      lotId: lot.lotId,
      productId: lot.productId,
      quantity: lot.quantity,
      enteredAt: lot.enteredAt,
      sourceType: lot.sourceType,
      sourceId: lot.sourceId,
      unitCost: costInfo.unitCost,
      originalUnitPrice: costInfo.originalUnitPrice,
      currency: costInfo.currency,
      exchangeRate: costInfo.exchangeRate,
    });

    totalQuantity += lot.quantity;
    totalValue += lotValue;
  }

  return {
    productId: productId.toString(),
    productName: lots[0]?.productId?.name || "Unknown",
    productUnit: lots[0]?.productId?.unit || "",
    totalQuantity,
    totalValue,
    lots: lotsWithCost.map((lot) => ({
      lotId: lot.lotId,
      productId: lot.productId._id.toString(),
      productName: lot.productId.name,
      quantity: lot.quantity,
      unitCost: lot.unitCost,
      originalUnitPrice: lot.originalUnitPrice,
      currency: lot.currency,
      exchangeRate: lot.exchangeRate,
      lotValue: lot.quantity * lot.unitCost,
      enteredAt: lot.enteredAt,
      sourceType: lot.sourceType,
    })),
  };
}

// Calculate valuation for entire warehouse
async function calculateWarehouseValuation(entrepotId: string) {
  const entrepot = await Entrepot.findById(entrepotId).select("name").lean();

  if (!entrepot) {
    throw new Error("Warehouse not found");
  }

  // Get all unique products in this warehouse with stock > 0
  const productsInStock = await StockLot.distinct("productId", {
    entrepotId,
    quantity: { $gt: 0 },
  });

  const productValuations = [];
  let totalQuantity = 0;
  let totalValue = 0;

  for (const productId of productsInStock) {
    const productVal = await calculateProductValuation(
      entrepotId,
      productId.toString(),
    );
    productValuations.push(productVal);
    totalQuantity += productVal.totalQuantity;
    totalValue += productVal.totalValue;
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
  const { method } = req;

  await dbConnect();

  // Ensure all models are registered - access modelName to trigger model initialization
  // This prevents "Schema hasn't been registered" errors with populate operations
  void StockLot.modelName;
  void Product.modelName;
  void Entrepot.modelName;
  void Reception.modelName;
  void LetterOfCredit.modelName;

  switch (method) {
    case "GET":
      try {
        // Get global valuation for all warehouses
        const warehouses = await Entrepot.find().select("_id").lean();

        const warehouseValuations = [];
        let grandTotalQuantity = 0;
        let grandTotalValue = 0;

        for (const warehouse of warehouses) {
          const warehouseVal = await calculateWarehouseValuation(
            warehouse._id.toString(),
          );

          // Only include warehouses with stock
          if (warehouseVal.totalProducts > 0) {
            warehouseValuations.push(warehouseVal);
            grandTotalQuantity += warehouseVal.totalQuantity;
            grandTotalValue += warehouseVal.totalValue;
          }
        }

        res.status(200).json({
          warehouses: warehouseValuations,
          grandTotal: {
            totalWarehouses: warehouseValuations.length,
            totalProducts: warehouseValuations.reduce(
              (sum, w) => sum + w.totalProducts,
              0,
            ),
            totalQuantity: grandTotalQuantity,
            totalValue: grandTotalValue,
          },
        });
      } catch (error: any) {
        console.error("Error calculating stock valuation:", error);
        res.status(500).json({ error: error.message });
      }
      break;

    default:
      res.setHeader("Allow", ["GET"]);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}

import { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import StockLot from "@/models/StockLot";
import Entrepot from "@/models/Entrepot";
import Reception from "@/models/Reception";
import LetterOfCredit from "@/models/LetterOfCredit";

// Helper function to get unit cost for a lot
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

function generateCSV(data: any): string {
  const headers = [
    "Warehouse",
    "Product",
    "Unit",
    "Lot ID",
    "Quantity",
    "Unit Cost (MRU)",
    "Original Price",
    "Currency",
    "Exchange Rate",
    "Lot Value (MRU)",
    "Source Type",
    "Entered Date",
  ];

  const rows = [headers.join(",")];

  for (const warehouse of data.warehouses) {
    for (const product of warehouse.products) {
      for (const lot of product.lots) {
        const row = [
          `"${warehouse.entrepotName}"`,
          `"${product.productName}"`,
          `"${product.productUnit}"`,
          `"${lot.lotId}"`,
          lot.quantity.toFixed(2),
          lot.unitCost.toFixed(2),
          lot.originalUnitPrice?.toFixed(2) || "N/A",
          lot.currency || "MRU",
          lot.exchangeRate?.toFixed(4) || "1.0000",
          lot.lotValue.toFixed(2),
          lot.sourceType,
          new Date(lot.enteredAt).toLocaleDateString(),
        ];
        rows.push(row.join(","));
      }

      // Add product summary row
      rows.push(
        [
          `"${warehouse.entrepotName}"`,
          `"${product.productName} - TOTAL"`,
          `"${product.productUnit}"`,
          '"-"',
          product.totalQuantity.toFixed(2),
          product.weightedAverageCost.toFixed(2),
          '"-"',
          '"-"',
          '"-"',
          product.totalValue.toFixed(2),
          '"-"',
          '"-"',
        ].join(","),
      );
      rows.push(""); // Empty line between products
    }

    // Add warehouse summary row
    rows.push(
      [
        `"${warehouse.entrepotName} - WAREHOUSE TOTAL"`,
        `"${warehouse.totalProducts} products"`,
        '"-"',
        '"-"',
        warehouse.totalQuantity.toFixed(2),
        '"-"',
        '"-"',
        '"-"',
        '"-"',
        warehouse.totalValue.toFixed(2),
        '"-"',
        '"-"',
      ].join(","),
    );
    rows.push(""); // Empty line between warehouses
  }

  // Add grand total
  rows.push(
    [
      '"GRAND TOTAL"',
      `"${data.grandTotal.totalWarehouses} warehouses, ${data.grandTotal.totalProducts} products"`,
      '"-"',
      '"-"',
      data.grandTotal.totalQuantity.toFixed(2),
      '"-"',
      '"-"',
      '"-"',
      '"-"',
      data.grandTotal.totalValue.toFixed(2),
      '"-"',
      '"-"',
    ].join(","),
  );

  return rows.join("\n");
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
        let data: any;

        if (entrepotId && typeof entrepotId === "string") {
          // Export for specific warehouse
          const entrepot = await Entrepot.findById(entrepotId)
            .select("name")
            .lean();
          if (!entrepot) {
            return res.status(404).json({ error: "Warehouse not found" });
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
              productName: lots[0]?.productId?.name || "Unknown",
              productUnit: lots[0]?.productId?.unit || "",
              totalQuantity: productTotalQuantity,
              totalValue: productTotalValue,
              lots: lotsWithCost,
            });

            totalQuantity += productTotalQuantity;
            totalValue += productTotalValue;
          }

          data = {
            warehouses: [
              {
                entrepotName: entrepot.name,
                totalProducts: productValuations.length,
                totalQuantity,
                totalValue,
                products: productValuations,
              },
            ],
            grandTotal: {
              totalWarehouses: 1,
              totalProducts: productValuations.length,
              totalQuantity,
              totalValue,
            },
          };
        } else {
          // Export for all warehouses
          const warehouses = await Entrepot.find().select("_id name").lean();
          const warehouseValuations = [];
          let grandTotalQuantity = 0;
          let grandTotalValue = 0;

          for (const warehouse of warehouses) {
            const productsInStock = await StockLot.distinct("productId", {
              entrepotId: warehouse._id,
              quantity: { $gt: 0 },
            });

            if (productsInStock.length === 0) continue;

            const productValuations = [];
            let warehouseTotalQuantity = 0;
            let warehouseTotalValue = 0;

            for (const productId of productsInStock) {
              const lots = await StockLot.find({
                entrepotId: warehouse._id,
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
                productName: lots[0]?.productId?.name || "Unknown",
                productUnit: lots[0]?.productId?.unit || "",
                totalQuantity: productTotalQuantity,
                totalValue: productTotalValue,
                lots: lotsWithCost,
              });

              warehouseTotalQuantity += productTotalQuantity;
              warehouseTotalValue += productTotalValue;
            }

            warehouseValuations.push({
              entrepotName: warehouse.name,
              totalProducts: productValuations.length,
              totalQuantity: warehouseTotalQuantity,
              totalValue: warehouseTotalValue,
              products: productValuations,
            });

            grandTotalQuantity += warehouseTotalQuantity;
            grandTotalValue += warehouseTotalValue;
          }

          data = {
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
          };
        }

        // Generate CSV
        const csv = generateCSV(data);
        const filename = entrepotId
          ? `stock-valuation-${entrepotId}-${Date.now()}.csv`
          : `stock-valuation-all-${Date.now()}.csv`;

        res.setHeader("Content-Type", "text/csv; charset=utf-8");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="${filename}"`,
        );
        res.status(200).send(csv);
      } catch (error: any) {
        console.error("Error exporting stock valuation:", error);
        res.status(500).json({ error: error.message });
      }
      break;

    default:
      res.setHeader("Allow", ["GET"]);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}

import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Sale from "@/models/Sale";
import StockLot from "@/models/StockLot";
import mongoose from "mongoose";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  await dbConnect();

  const { action } = req.query;

  switch (action) {
    case "traceability":
      return handleTraceability(req, res);
    case "lot-sales":
      return handleLotSales(req, res);
    case "product-lineage":
      return handleProductLineage(req, res);
    default:
      return res.status(400).json({ message: "Invalid action" });
  }
}

/**
 * Get full traceability chain for a specific lot:
 * Which lot → Which reception → Which sales
 * Query params: lotId
 */
async function handleTraceability(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { lotId } = req.query;

    if (!lotId) {
      return res.status(400).json({ message: "lotId is required" });
    }

    // 1. Get the lot
    const lot = await StockLot.findOne({ lotId: lotId as string })
      .populate("sourceId")
      .populate("sourceDetails.letterOfCreditId")
      .populate("sourceDetails.fromEntrepotId");

    if (!lot) {
      return res.status(404).json({ message: `Lot ${lotId} not found` });
    }

    // 2. Find sales that used this lot
    const sales = await Sale.find({
      "soldProducts.allocatedFromLots.lotId": lotId,
    })
      .populate("autorisationAchatId")
      .populate("entrepotId")
      .sort({ soldAt: -1 });

    // 3. Compile traceability information
    const traceability = {
      lot: {
        lotId: lot.lotId,
        productId: lot.productId,
        originalQuantity: lot.quantity,
        qualityStatus: lot.qualityStatus,
        enteredAt: lot.enteredAt,
        expirationDate: lot.expirationDate,
      },
      source: {
        sourceType: lot.sourceType, // RECEPTION, TRANSFER, RETURN
        sourceDetails: lot.sourceDetails,
        sourceRecord: lot.sourceId,
      },
      sales: sales.map((sale: any) => {
        const quantityFromThisLot = sale.soldProducts
          .filter((sp: any) =>
            sp.allocatedFromLots.some((a: any) => a.lotId === lotId),
          )
          .reduce((sum: number, sp: any) => {
            const allocation = sp.allocatedFromLots.find(
              (a: any) => a.lotId === lotId,
            );
            return sum + (allocation?.quantityFromLot || 0);
          }, 0);

        return {
          invoiceNumber: sale.invoiceNumber,
          soldAt: sale.soldAt,
          quantityFromThisLot,
          autorisationAchat: sale.autorisationAchatId,
          entrepot: sale.entrepotId,
          totalSaleAmount: sale.totalAmount,
        };
      }),
      summary: {
        totalQuantityCreated: lot.quantity,
        totalQuantitySold: sales.reduce((sum: number, sale: any) => {
          const qty = sale.soldProducts
            .filter((sp: any) =>
              sp.allocatedFromLots.some((a: any) => a.lotId === lotId),
            )
            .reduce((s: number, sp: any) => {
              const allocation = sp.allocatedFromLots.find(
                (a: any) => a.lotId === lotId,
              );
              return s + (allocation?.quantityFromLot || 0);
            }, 0);
          return sum + qty;
        }, 0),
        currentRemaining: lot.quantity,
      },
    };

    return res.status(200).json({
      success: true,
      data: traceability,
    });
  } catch (error: any) {
    console.error("Error in traceability:", error);
    return res.status(500).json({
      message: "Error retrieving traceability",
      error: error.message,
    });
  }
}

/**
 * Find all sales that used a specific lot
 * Query params: lotId
 */
async function handleLotSales(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { lotId } = req.query;

    if (!lotId) {
      return res.status(400).json({ message: "lotId is required" });
    }

    const sales = await Sale.find({
      "soldProducts.allocatedFromLots.lotId": lotId,
    })
      .populate({
        path: "autorisationAchatId",
        populate: [
          { path: "beneficiaireId", select: "nameFr nameAr nni" },
          { path: "campaignId", select: "name" },
        ],
      })
      .populate("entrepotId", "name location")
      .populate("soldProducts.productId", "name unit")
      .sort({ soldAt: -1 });

    // Extract lot allocation details for each sale
    const salesWithLotInfo = sales.map((sale: any) => ({
      _id: sale._id,
      invoiceNumber: sale.invoiceNumber,
      soldAt: sale.soldAt,
      beneficiary: (sale.autorisationAchatId as any).beneficiaireId,
      campaign: (sale.autorisationAchatId as any).campaignId,
      entrepot: sale.entrepotId,
      totalAmount: sale.totalAmount,
      productsFromThisLot: sale.soldProducts
        .filter((sp: any) =>
          sp.allocatedFromLots.some((a: any) => a.lotId === lotId),
        )
        .map((sp: any) => ({
          product: sp.productId,
          quantityFromLot: sp.allocatedFromLots.find(
            (a: any) => a.lotId === lotId,
          )?.quantityFromLot,
          unitPrice: sp.unitPrice,
          totalProductPrice: sp.quantity * sp.unitPrice,
        })),
    }));

    return res.status(200).json({
      success: true,
      data: salesWithLotInfo,
    });
  } catch (error: any) {
    console.error("Error in lot-sales:", error);
    return res.status(500).json({
      message: "Error retrieving sales for lot",
      error: error.message,
    });
  }
}

/**
 * Get complete lineage for a product - shows which lots were created and sold
 * Query params: productId, entrepotId (optional - if not provided, shows across all warehouses)
 */
async function handleProductLineage(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { productId, entrepotId } = req.query;

    if (!productId) {
      return res.status(400).json({ message: "productId is required" });
    }

    // Get all lots for this product
    const query: any = {
      productId: new mongoose.Types.ObjectId(productId as string),
    };

    if (entrepotId) {
      query.entrepotId = new mongoose.Types.ObjectId(entrepotId as string);
    }

    const lots = await StockLot.find(query)
      .populate("sourceId")
      .populate("sourceDetails.fromEntrepotId")
      .sort({ enteredAt: -1 });

    // For each lot, find if it was sold
    const lineageData = await Promise.all(
      lots.map(async (lot: any) => {
        const sales = await Sale.find({
          "soldProducts.allocatedFromLots.lotId": lot.lotId,
        }).select("invoiceNumber soldAt totalAmount");

        return {
          lot: {
            lotId: lot.lotId,
            quantity: lot.quantity,
            sourceType: lot.sourceType,
            enteredAt: lot.enteredAt,
            qualityStatus: lot.qualityStatus,
            expirationDate: lot.expirationDate,
          },
          source: {
            sourceType: lot.sourceType,
            sourceDate: lot.sourceDetails?.receptionDate,
            fromWarehouse: lot.sourceDetails?.fromEntrepotId,
          },
          sales: sales.map((s: any) => ({
            invoiceNumber: s.invoiceNumber,
            soldAt: s.soldAt,
          })),
        };
      }),
    );

    return res.status(200).json({
      success: true,
      productId,
      entrepotId: entrepotId || "all",
      totalLots: lots.length,
      data: lineageData,
    });
  } catch (error: any) {
    console.error("Error in product-lineage:", error);
    return res.status(500).json({
      message: "Error retrieving product lineage",
      error: error.message,
    });
  }
}

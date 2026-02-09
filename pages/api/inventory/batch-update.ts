import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Inventory from "@/models/Inventory";
import StockLot from "@/models/StockLot";
import { getServerSession } from "next-auth";
import authOptions from "@/pages/api/auth/[...nextauth]";
import { INVENTAIRE_STATUS } from "@/constants/status";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    const session = await getServerSession(req, res, authOptions);

    if (!session) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    await dbConnect();

    const { items, inventoryDate } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Items array is required" });
    }

    const results = [];

    for (const item of items) {
      const { productId, entrepotId, actualQuantity, comment } = item;

      if (!productId || !entrepotId || actualQuantity === undefined) {
        continue;
      }

      // Calculate theoretical quantity from stock lots (FIFO)
      const lots = await StockLot.find({
        entrepotId,
        productId,
        quantity: { $gt: 0 },
      }).sort({ enteredAt: 1 });

      const theoreticalQuantity = lots.reduce(
        (sum, lot) => sum + lot.quantity,
        0,
      );

      // Calculate discrepancy
      const discrepancy = actualQuantity - theoreticalQuantity;

      // Determine status
      let status;
      if (discrepancy > 0) status = INVENTAIRE_STATUS.EXCESS;
      else if (discrepancy < 0) status = INVENTAIRE_STATUS.SHORTAGE;
      else status = INVENTAIRE_STATUS.OK;

      // Create inventory record (not update)
      const inventory = await Inventory.create({
        productId,
        entrepotId,
        theoreticalQuantity,
        actualQuantity,
        discrepancy,
        status,
        comment: comment || undefined,
        inventoryAt: inventoryDate ? new Date(inventoryDate) : new Date(),
        recalculatedAt: new Date(),
      });

      await inventory.populate("productId entrepotId");

      results.push(inventory);
    }

    res.status(200).json({
      message: "Physical inventory created successfully",
      created: results.length,
      results,
    });
  } catch (error) {
    console.error("Error creating physical inventory:", error);
    res.status(500).json({
      message: "Internal server error",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

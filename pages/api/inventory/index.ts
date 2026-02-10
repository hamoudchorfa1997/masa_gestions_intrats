import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Inventory from "@/models/Inventory";
import StockLot from "@/models/StockLot";
import Product from "@/models/Product";
import Entrepot from "@/models/Entrepot";
import { INVENTAIRE_STATUS } from "@/constants/status";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  await dbConnect();

  switch (req.method) {
    case "GET":
      return getInventories(req, res);
    case "POST":
      return createInventory(req, res);
    default:
      return res.status(405).json({ message: "Method not allowed" });
  }
}

// GET /api/inventory - Get all inventories with filters and pagination
async function getInventories(req: NextApiRequest, res: NextApiResponse) {
  try {
    const {
      page = 1,
      limit = 10,
      search = "",
      entrepotId,
      productId,
      status,
      inventoryAt,
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Build filter
    const filter: any = {};

    if (entrepotId) {
      filter.entrepotId = entrepotId;
    }

    if (productId) {
      filter.productId = productId;
    }

    if (status) {
      filter.status = status;
    }

    if (inventoryAt) {
      // Filter by date - match inventories on the selected date
      const selectedDate = new Date(inventoryAt as string);
      const nextDay = new Date(selectedDate);
      nextDay.setDate(nextDay.getDate() + 1);

      filter.inventoryAt = {
        $gte: selectedDate,
        $lt: nextDay,
      };
    }

    // Get inventories with population
    let query = Inventory.find(filter)
      .populate("productId", "name unit")
      .populate("entrepotId", "name location")
      .sort({ inventoryAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    // Apply search if provided
    if (search) {
      const searchRegex = new RegExp(search as string, "i");
      const products = await Product.find({ name: searchRegex }).select("_id");
      const entrepots = await Entrepot.find({ name: searchRegex }).select(
        "_id",
      );

      filter.$or = [
        { productId: { $in: products.map((p) => p._id) } },
        { entrepotId: { $in: entrepots.map((e) => e._id) } },
      ];

      query = Inventory.find(filter)
        .populate("productId", "name unit")
        .populate("entrepotId", "name location")
        .sort({ inventoryAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limitNum);
    }

    const [inventories, total] = await Promise.all([
      query.exec(),
      Inventory.countDocuments(filter),
    ]);

    return res.status(200).json({
      data: inventories,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error: any) {
    console.error("Error fetching inventories:", error);
    return res.status(500).json({ message: error.message });
  }
}

// POST /api/inventory - Create or update inventory (usually done automatically)
// async function createInventory(
//   req: NextApiRequest,
//   res: NextApiResponse,
// ) {
//   try {
//     const { productId, entrepotId, theoreticalQuantity, actualQuantity } =
//       req.body;

//     if (!productId || !entrepotId || theoreticalQuantity === undefined) {
//       return res.status(400).json({ message: "Missing required fields" });
//     }

//     // Calculate discrepancy and status
//     let ecart = 0;
//     let status;

//     if (actualQuantity !== undefined) {
//       ecart = actualQuantity - theoreticalQuantity;

//       if (ecart > 0) {
//         status = "EXCESS";
//       } else if (ecart < 0) {
//         status = "SHORTAGE";
//       }
//     }

//     // Upsert inventory
//     const inventory = await Inventory.findOneAndUpdate(
//       { productId, entrepotId },
//       {
//         theoreticalQuantity,
//         actualQuantity,
//         ecart,
//         status,
//         ...(actualQuantity !== undefined && { inventoryAt: new Date() }),
//       },
//       { upsert: true, new: true },
//     )
//       .populate("productId", "name unit")
//       .populate("entrepotId", "name location");

//     return res.status(200).json(inventory);
//   } catch (error: any) {
//     console.error("Error creating/updating inventory:", error);
//     return res.status(500).json({ message: error.message });
//   }
// }

async function createInventory(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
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
      const ecart = actualQuantity - theoreticalQuantity;

      // Determine status
      let status;
      if (ecart > 0) status = INVENTAIRE_STATUS.EXCESS;
      else if (ecart < 0) status = INVENTAIRE_STATUS.SHORTAGE;
      else status = INVENTAIRE_STATUS.OK;

      // Create inventory record (not update)
      const inventory = await Inventory.create({
        productId,
        entrepotId,
        theoreticalQuantity,
        actualQuantity,
        ecart,
        status,
        comment: comment || undefined,
        inventoryAt: inventoryDate ? new Date(inventoryDate) : new Date(),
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

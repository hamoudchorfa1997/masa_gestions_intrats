import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Inventory from "@/models/Inventory";
import StockLot from "@/models/StockLot";
import Product from "@/models/Product";
import Entrepot from "@/models/Entrepot";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  await dbConnect();

  switch (req.method) {
    case "GET":
      return getInventories(req, res);
    case "POST":
      return createOrUpdateInventory(req, res);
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

    // Get inventories with population
    let query = Inventory.find(filter)
      .populate("productId", "name unit")
      .populate("entrepotId", "name location")

      .sort({ recalculatedAt: -1 })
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
        .populate("campaignId", "name")
        .sort({ recalculatedAt: -1 })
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
async function createOrUpdateInventory(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    const { productId, entrepotId, theoreticalQuantity, actualQuantity } =
      req.body;

    if (!productId || !entrepotId || theoreticalQuantity === undefined) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Calculate discrepancy and status
    let discrepancy = 0;
    let status;

    if (actualQuantity !== undefined) {
      discrepancy = actualQuantity - theoreticalQuantity;

      if (discrepancy > 0) {
        status = "EXCESS";
      } else if (discrepancy < 0) {
        status = "SHORTAGE";
      }
    }

    // Upsert inventory
    const inventory = await Inventory.findOneAndUpdate(
      { productId, entrepotId },
      {
        theoreticalQuantity,
        actualQuantity,
        discrepancy,
        status,
        recalculatedAt: new Date(),
        ...(actualQuantity !== undefined && { lastInventoryAt: new Date() }),
      },
      { upsert: true, new: true },
    )
      .populate("productId", "name unit")
      .populate("entrepotId", "name location");

    return res.status(200).json(inventory);
  } catch (error: any) {
    console.error("Error creating/updating inventory:", error);
    return res.status(500).json({ message: error.message });
  }
}

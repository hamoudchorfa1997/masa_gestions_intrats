import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Entrepot from "@/models/Entrepot";
import Product from "@/models/Product";
import Stock from "@/models/Stock";
import StockLot from "@/models/StockLot";
import { PaginatedResponse } from "@/types/api";
import { IEntrepot } from "@/models/Entrepot";

// Ensure models are registered for aggregation
void Product;
void Stock;
void StockLot;

interface EntrepotWithStockData extends IEntrepot {
  stocks: any[];
  totalStocks: number;
  totalQuantity: number;
  totalLots: number;
  productsData: any[];
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  await dbConnect();

  switch (req.method) {
    case "GET":
      return handleGet(req, res);
    default:
      return res.status(405).json({ message: "Method not allowed" });
  }
}

async function handleGet(
  req: NextApiRequest,
  res: NextApiResponse<PaginatedResponse<EntrepotWithStockData>>,
) {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;

    // Build match stage for filtering
    const matchStage: any = {};

    // Add search filter if provided
    if (search) {
      matchStage.$or = [
        { name: { $regex: search as string, $options: "i" } },
        {
          "productsData.name": {
            $regex: search as string,
            $options: "i",
          },
        },
      ];
    }

    const pipeline: any = [
      {
        $lookup: {
          from: "stocks",
          localField: "_id",
          foreignField: "entrepotId",
          as: "stocks",
        },
      },
      {
        $lookup: {
          from: "stocklots",
          localField: "_id",
          foreignField: "entrepotId",
          as: "lots",
        },
      },
      {
        $lookup: {
          from: "products",
          localField: "stocks.productId",
          foreignField: "_id",
          as: "productsData",
        },
      },
      {
        $addFields: {
          totalStocks: { $size: "$stocks" },
          totalQuantity: { $sum: "$stocks.actualQuantity" },
          totalLots: { $size: "$lots" },
        },
      },
      // Calculate productsData by grouping lots by product
      {
        $addFields: {
          productsData: {
            $let: {
              vars: {
                // Get unique product IDs from lots (more accurate than stocks)
                uniqueProducts: {
                  $map: {
                    input: {
                      $setUnion: [
                        {
                          $map: {
                            input: "$lots",
                            as: "lot",
                            in: "$$lot.productId",
                          },
                        },
                        [],
                      ],
                    },
                    as: "pid",
                    in: "$$pid",
                  },
                },
              },
              in: {
                $map: {
                  input: "$$uniqueProducts",
                  as: "pid",
                  in: {
                    _id: "$$pid",
                    product: {
                      $arrayElemAt: [
                        {
                          $filter: {
                            input: "$productsData",
                            as: "pd",
                            cond: { $eq: ["$$pd._id", "$$pid"] },
                          },
                        },
                        0,
                      ],
                    },
                    // Sum quantities from all lots for this product
                    totalQuantity: {
                      $sum: {
                        $map: {
                          input: {
                            $filter: {
                              input: "$lots",
                              as: "lot",
                              cond: { $eq: ["$$lot.productId", "$$pid"] },
                            },
                          },
                          as: "lot",
                          in: "$$lot.quantity",
                        },
                      },
                    },
                    // Sum theoretical quantities from all lots as well (same as actual)
                    totalTheoreticalQuantity: {
                      $sum: {
                        $map: {
                          input: {
                            $filter: {
                              input: "$lots",
                              as: "lot",
                              cond: { $eq: ["$$lot.productId", "$$pid"] },
                            },
                          },
                          as: "lot",
                          in: "$$lot.quantity",
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      // Keep only essential stock fields for reference
      {
        $addFields: {
          stocks: {
            $map: {
              input: "$stocks",
              as: "stock",
              in: {
                _id: "$$stock._id",
                entrepotId: "$$stock.entrepotId",
                productId: "$$stock.productId",
                theoreticalQuantity: "$$stock.theoreticalQuantity",
                actualQuantity: "$$stock.actualQuantity",
                lastUpdatedAt: "$$stock.lastUpdatedAt",
                lastVerifiedAt: "$$stock.lastVerifiedAt",
                createdAt: "$$stock.createdAt",
                updatedAt: "$$stock.updatedAt",
                product: {
                  $arrayElemAt: [
                    {
                      $filter: {
                        input: "$productsData",
                        as: "pd",
                        cond: { $eq: ["$$pd._id", "$$stock.productId"] },
                      },
                    },
                    0,
                  ],
                },
              },
            },
          },
        },
      },
      ...(Object.keys(matchStage).length > 0 ? [{ $match: matchStage }] : []),
      { $sort: { createdAt: -1 } },
      { $skip: (Number(page) - 1) * Number(limit) },
      { $limit: Number(limit) },
    ];

    const data = await Entrepot.aggregate(pipeline);

    // Count with same filters
    const countPipeline: any = [
      {
        $lookup: {
          from: "stocks",
          localField: "_id",
          foreignField: "entrepotId",
          as: "stocks",
        },
      },
      {
        $lookup: {
          from: "products",
          localField: "stocks.productId",
          foreignField: "_id",
          as: "productsData",
        },
      },
      ...(Object.keys(matchStage).length > 0 ? [{ $match: matchStage }] : []),
      { $count: "total" },
    ];

    const countResult = await Entrepot.aggregate(countPipeline);
    const total = countResult.length > 0 ? countResult[0].total : 0;

    return res.status(200).json({
      data,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error("Error fetching entrepots and stocks:", error);
    return res.status(500).json({
      message: "Internal server error",
      data: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
    } as any);
  }
}

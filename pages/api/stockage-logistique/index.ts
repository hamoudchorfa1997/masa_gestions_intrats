import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Entrepot from "@/models/Entrepot";
import Product from "@/models/Product";
import { PaginatedResponse } from "@/types/api";
import { IEntrepot } from "@/models/Entrepot";

// Ensure models are registered for aggregation
void Product;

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
  res: NextApiResponse<PaginatedResponse<IEntrepot>>,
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
          from: "products",
          localField: "stocks.productId",
          foreignField: "_id",
          as: "productsData",
        },
      },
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

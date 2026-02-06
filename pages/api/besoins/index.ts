import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Besoin from "@/models/Besoin";
import { PaginatedResponse } from "@/types/api";
import { IBesoin } from "@/models";
import { handlePaginatedApiError } from "@/lib/api-error-handler";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    await dbConnect();
  } catch (error) {
    return handlePaginatedApiError(error, res, "Failed to connect to database");
  }

  switch (req.method) {
    case "GET":
      return handleGet(req, res);
    case "POST":
      return handlePost(req, res);
    default:
      return res.status(405).json({ message: "Method not allowed" });
  }
}

async function handleGet(
  req: NextApiRequest,
  res: NextApiResponse<PaginatedResponse<IBesoin>>,
) {
  try {
    const { page = 1, limit = 10, search = "", status } = req.query;

    // Build match stage for filtering
    const matchStage: any = {};

    // Add status filter if provided
    if (status && typeof status === "string") {
      matchStage.status = status;
    }

    // Add search filter if provided
    if (search) {
      matchStage.$or = [
        { "campaign.name": { $regex: search as string, $options: "i" } },
        {
          "products.product.name": {
            $regex: search as string,
            $options: "i",
          },
        },
      ];
    }

    const pipeline: any = [
      {
        $lookup: {
          from: "campaigns",
          localField: "campaignId",
          foreignField: "_id",
          as: "campaign",
        },
      },
      { $unwind: "$campaign" },

      {
        $lookup: {
          from: "products",
          localField: "products.productId",
          foreignField: "_id",
          as: "productsData",
        },
      },
      {
        $addFields: {
          products: {
            $map: {
              input: "$products",
              as: "p",
              in: {
                quantity: "$$p.quantity",
                product: {
                  $arrayElemAt: [
                    {
                      $filter: {
                        input: "$productsData",
                        as: "pd",
                        cond: { $eq: ["$$pd._id", "$$p.productId"] },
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

    const data = await Besoin.aggregate(pipeline);

    // Count with same filters
    const countPipeline: any = [
      {
        $lookup: {
          from: "campaigns",
          localField: "campaignId",
          foreignField: "_id",
          as: "campaign",
        },
      },
      { $unwind: "$campaign" },
      ...(Object.keys(matchStage).length > 0 ? [{ $match: matchStage }] : []),
      { $count: "total" },
    ];

    const countResult = await Besoin.aggregate(countPipeline);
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
    return handlePaginatedApiError(error, res, "Error fetching besoins");
  }
}

async function handlePost(req: NextApiRequest, res: NextApiResponse) {
  try {
    const besoin = await Besoin.create(req.body);
    return res.status(201).json(besoin);
  } catch (error: any) {
    console.error("Error creating besoin:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        message: "Un besoin avec ce numéro existe déjà",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Données invalides",
        errors: error.errors,
      });
    }

    return res.status(400).json({
      message: error.message || "Erreur lors de la création",
    });
  }
}

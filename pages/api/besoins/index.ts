import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Besoin from "@/models/Besoin";
import { PaginatedResponse } from "@/types/api";
import { IBesoin } from "@/models";
import { containsCSSVariable } from "framer-motion";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  await dbConnect();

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
  res: NextApiResponse<PaginatedResponse<IBesoin>>
) {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;

    const matchStage = search
      ? {
          $or: [
            { "campaign.name": { $regex: search as string, $options: "i" } },
            {
              "products.product.name": {
                $regex: search as string,
                $options: "i",
              },
            },
            { status: { $regex: search as string, $options: "i" } },
          ],
        }
      : {};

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

      { $match: matchStage },
      { $sort: { createdAt: -1 } },
      { $skip: (Number(page) - 1) * Number(limit) },
      { $limit: Number(limit) },
    ];

    const data = await Besoin.aggregate(pipeline);
    const total = await Besoin.countDocuments();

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
    console.error("Error fetching besoins:", error);
    return res.status(500).json({
      message: "Internal server error",
      data: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
    } as any);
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

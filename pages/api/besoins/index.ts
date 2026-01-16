import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Besoin from "@/models/Besoin";
import { PaginatedResponse } from "@/types/api";
import { Approvisionnement, IBesoin } from "@/models";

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

// async function handleGet(
//   req: NextApiRequest,
//   res: NextApiResponse<PaginatedResponse<IBesoin>>
// ) {
//   try {
//     const { page = 1, limit = 10, search = "" } = req.query;

//     // Build search query
//     const query = search
//       ? {
//           $or: [
//             { numero: new RegExp(search as string, "i") },
//             { campagneAgricole: new RegExp(search as string, "i") },
//             { status: new RegExp(search as string, "i") },
//           ],
//         }
//       : {};

//     const total = await Besoin.countDocuments(query);
//     const data = await Besoin.find(query)
//       .limit(Number(limit))
//       .skip((Number(page) - 1) * Number(limit))
//       .sort({ createdAt: -1 });

//     return res.status(200).json({
//       data,
//       pagination: {
//         page: Number(page),
//         limit: Number(limit),
//         total,
//         totalPages: Math.ceil(total / Number(limit)),
//       },
//     });
//   } catch (error) {
//     console.error("Error fetching besoins:", error);
//     return res.status(500).json({
//       message: "Internal server error",
//       data: [],
//       pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
//     } as any);
//   }
// }
async function handleGet(
  req: NextApiRequest,
  res: NextApiResponse<PaginatedResponse<IBesoin>>
) {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;

    const query = search
      ? {
          $or: [
            { status: new RegExp(search as string, "i") },
            { justification: new RegExp(search as string, "i") },
          ],
        }
      : {};

    const total = await Besoin.countDocuments(query);
    const data = await Besoin.aggregate([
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
        $match: search
          ? {
              $or: [
                { "campaign.name": { $regex: search, $options: "i" } },
                { status: { $regex: search, $options: "i" } },
              ],
            }
          : {},
      },
      { $sort: { createdAt: -1 } },
      { $skip: (Number(page) - 1) * Number(limit) },
      { $limit: Number(limit) },
    ]);

    // const data = await Besoin.find(query)
    //   .populate("campaignId")
    //   .populate("createdBy")
    //   .limit(Number(limit))
    //   .skip((Number(page) - 1) * Number(limit))
    //   .sort({ createdAt: -1 });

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

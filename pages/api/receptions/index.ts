import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import { PaginatedResponse } from "@/types/api";
import { IReception, Reception } from "@/models";
import { LetterOfCredit } from "@/models";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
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
  res: NextApiResponse<PaginatedResponse<IReception>>,
) {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;

    const query = search
      ? {
          $or: [
            { name: new RegExp(search as string, "i") },
            { unit: new RegExp(search as string, "i") },
          ],
        }
      : {};

    const total = await Reception.countDocuments(query);
    const data = await Reception.find(query)
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort({ createdAt: -1 });

    return res.status(200).json({
      data,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
    // // Build match stage for filtering
    // const matchStage: any = {};

    // // Add search filter if provided
    // if (search) {
    //   matchStage.$or = [
    //     {
    //       "letterOfCredit.numero": { $regex: search as string, $options: "i" },
    //     },
    //     {
    //       "receivedProducts.product.name": {
    //         $regex: search as string,
    //         $options: "i",
    //       },
    //     },
    //   ];
    // }

    // const pipeline: any = [
    //   {
    //     $lookup: {
    //       from: "letterofcredits",
    //       localField: "letterOfCreditId",
    //       foreignField: "_id",
    //       as: "letterOfCredit",
    //     },
    //   },
    //   { $unwind: "$letterOfCredit" },

    //   {
    //     $lookup: {
    //       from: "products",
    //       localField: "receivedProducts.productId",
    //       foreignField: "_id",
    //       as: "productsData",
    //     },
    //   },
    //   {
    //     $addFields: {
    //       receivedProducts: {
    //         $map: {
    //           input: "$receivedProducts",
    //           as: "rp",
    //           in: {
    //             productId: "$$rp.productId",
    //             quantity: "$$rp.quantity",
    //             qualityStatus: "$$rp.qualityStatus",
    //             product: {
    //               $arrayElemAt: [
    //                 {
    //                   $filter: {
    //                     input: "$productsData",
    //                     as: "pd",
    //                     cond: { $eq: ["$$pd._id", "$$rp.productId"] },
    //                   },
    //                 },
    //                 0,
    //               ],
    //             },
    //           },
    //         },
    //       },
    //     },
    //   },

    //   ...(Object.keys(matchStage).length > 0 ? [{ $match: matchStage }] : []),
    //   { $sort: { receivedAt: -1 } },
    //   { $skip: (Number(page) - 1) * Number(limit) },
    //   { $limit: Number(limit) },
    // ];

    // const data = await Reception.aggregate(pipeline);

    // // Count with same filters
    // const countPipeline: any = [
    //   {
    //     $lookup: {
    //       from: "letterofcredits",
    //       localField: "letterOfCreditId",
    //       foreignField: "_id",
    //       as: "letterOfCredit",
    //     },
    //   },
    //   { $unwind: "$letterOfCredit" },
    //   ...(Object.keys(matchStage).length > 0 ? [{ $match: matchStage }] : []),
    //   { $count: "total" },
    // ];

    // const countResult = await Reception.aggregate(countPipeline);
    // const total = countResult.length > 0 ? countResult[0].total : 0;

    // return res.status(200).json({
    //   data,
    //   pagination: {
    //     page: Number(page),
    //     limit: Number(limit),
    //     total,
    //     totalPages: Math.ceil(total / Number(limit)),
    //   },
    // });
  } catch (error) {
    console.error("Error fetching receptions:", error);
    return res.status(500).json({
      message: "Internal server error",
      data: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
    } as any);
  }
}

async function handlePost(req: NextApiRequest, res: NextApiResponse) {
  try {
    console.log("Creating reception with data:", req.body);
    const { letterOfCreditId } = req.body;
    // 1️⃣ Vérification présence
    if (!letterOfCreditId) {
      return res.status(400).json({ message: "letterOfCreditId is required" });
    }

    // 2️⃣ Vérification existence
    const letterOfCredit = await LetterOfCredit.findById(letterOfCreditId);
    if (!letterOfCredit) {
      return res.status(404).json({ message: "Lettre de crédit non trouvée" });
    }
    // 3️⃣ Vérifier disponibilité
    if (letterOfCredit.isReceived) {
      return res.status(400).json({
        message: "Cette lettre de crédit a déjà été réceptionnée",
      });
    }

    const reception = await Reception.create(req.body);

    // 5️⃣ Mettre à jour la lettre de crédit
    letterOfCredit.isReceived = true;
    await letterOfCredit.save();

    return res.status(201).json(reception);
  } catch (error: any) {
    console.error("Error creating reception:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        message: "Une réception avec cette référence existe déjà",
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

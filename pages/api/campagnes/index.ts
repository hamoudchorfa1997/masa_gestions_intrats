import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Campaign from "@/models/Campaign";
import Product from "@/models/Product";
import { PaginatedResponse } from "@/types/api";
import { ICampaign } from "@/models";
import {
  handlePaginatedApiError,
  handleApiError,
} from "@/lib/api-error-handler";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    await dbConnect();
  } catch (error) {
    return handleApiError(error, res, "Failed to connect to database");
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
  res: NextApiResponse<PaginatedResponse<ICampaign>>,
) {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;

    const query = search
      ? {
          $or: [
            { name: { $regex: search as string, $options: "i" } },
            { status: { $regex: search as string, $options: "i" } },
          ],
        }
      : {};

    const total = await Campaign.countDocuments(query);

    const data = await Campaign.find(query)
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit))
      .lean(); // Use lean() to avoid populate issues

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
    return handlePaginatedApiError(error, res, "Error fetching campaigns");
  }
}

async function handlePost(req: NextApiRequest, res: NextApiResponse) {
  try {
    const campaign = await Campaign.create(req.body);
    return res.status(201).json(campaign);
  } catch (error: any) {
    console.error("Error creating campaign:", error);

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

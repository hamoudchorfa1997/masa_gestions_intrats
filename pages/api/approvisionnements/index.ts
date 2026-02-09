import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Approvisionnement from "@/models/Approvisionnement";
import { PaginatedResponse } from "@/types/api";
import { IApprovisionnement } from "@/models";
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
  res: NextApiResponse<PaginatedResponse<IApprovisionnement>>,
) {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;

    // Build search query
    const query = search
      ? {
          $or: [
            { numero: new RegExp(search as string, "i") },
            { campagneAgricole: new RegExp(search as string, "i") },
            { status: new RegExp(search as string, "i") },
          ],
        }
      : {};

    const total = await Approvisionnement.countDocuments(query);
    const data = await Approvisionnement.find(query)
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
  } catch (error) {
    return handlePaginatedApiError(
      error,
      res,
      "Error fetching approvisionnements",
    );
  }
}

async function handlePost(req: NextApiRequest, res: NextApiResponse) {
  try {
    const approvisionnement = await Approvisionnement.create(req.body);
    return res.status(201).json(approvisionnement);
  } catch (error: any) {
    console.error("Error creating approvisionnement:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        message: "Un approvisionnement avec ce numéro existe déjà",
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

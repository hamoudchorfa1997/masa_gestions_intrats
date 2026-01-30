import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import { PaginatedResponse } from "@/types/api";
import Entrepot, { IEntrepot } from "@/models/Entrepot";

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

/**
 * 🔹 GET /api/entrepots
 */
async function handleGet(
  req: NextApiRequest,
  res: NextApiResponse<PaginatedResponse<IEntrepot>>,
) {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;

    const query = search
      ? {
          $or: [
            { name: new RegExp(search as string, "i") },
            { location: new RegExp(search as string, "i") },
          ],
        }
      : {};

    const total = await Entrepot.countDocuments(query);

    const data = await Entrepot.find(query)
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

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
    console.error("Error fetching entrepots:", error);
    return res.status(500).json({
      message: "Internal server error",
      data: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
    } as any);
  }
}

/**
 * 🔹 POST /api/entrepots
 */
async function handlePost(
  req: NextApiRequest,
  res: NextApiResponse<IEntrepot | { message: string }>,
) {
  try {
    const { name, location } = req.body;

    if (!name || !location) {
      return res.status(400).json({
        message: "Les champs name et location sont obligatoires",
      });
    }

    const entrepot = await Entrepot.create({
      name,
      location,
    });

    return res.status(201).json(entrepot);
  } catch (error) {
    console.error("Error creating entrepot:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

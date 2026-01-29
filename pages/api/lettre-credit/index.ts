import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import LetterOfCredit from "@/models/LetterOfCredit";
import Consultation from "@/models/Consultation";
import Product from "@/models/Product";
import { Besoin } from "@/models";
import { PaginatedResponse } from "@/types/api";
import { ILetterOfCredit } from "@/models/LetterOfCredit";

// Ensure models are registered for populate
void Consultation;
void Product;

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
  res: NextApiResponse<PaginatedResponse<ILetterOfCredit>>,
) {
  try {
    const {
      page = 1,
      limit = 10,
      consultationId,
      isValidatedByCdd,
      isReceived,
    } = req.query;

    // Build query
    const query: any = {};
    if (consultationId) {
      query.consultationId = consultationId;
    }
    if (isValidatedByCdd !== undefined) {
      query.isValidatedByCdd = isValidatedByCdd === "true";
    }
    if (isReceived !== undefined) {
      query.isReceived = isReceived === "true";
    }

    // make sure that all models are registered for populate
    void Consultation;
    void Product;
    void Besoin;
    void LetterOfCredit;

    const total = await LetterOfCredit.countDocuments(query);
    const data = await LetterOfCredit.find(query)
      .populate({
        path: "consultationId",
        populate: {
          path: "besoinsId",
          populate: {
            path: "campaignId",
          },
        },
      })
      .populate("chargedQuantity.productId")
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
    console.error("Error fetching lettres de crédit:", error);
    return res.status(500).json({
      message: "Internal server error",
      data: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
    } as any);
  }
}

async function handlePost(req: NextApiRequest, res: NextApiResponse) {
  try {
    const {
      consultationId,
      bankName,
      openedAt,
      confirmedAt,
      isValidatedByCdd,
      validatedAt,
      chargedQuantity,
      documents,
    } = req.body;

    // Create lettre de crédit
    const lettreCredit = await LetterOfCredit.create({
      consultationId,
      bankName,
      openedAt,
      confirmedAt,
      isValidatedByCdd: isValidatedByCdd || false,
      validatedAt,
      chargedQuantity,
      documents: documents || [],
    });

    return res.status(201).json(lettreCredit);
  } catch (error: any) {
    console.error("Error creating lettre de crédit:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Données invalides",
        errors: error.errors,
      });
    }

    return res.status(400).json({
      message:
        error.message || "Erreur lors de la création de la lettre de crédit",
    });
  }
}

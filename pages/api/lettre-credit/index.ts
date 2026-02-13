import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import LetterOfCredit from "@/models/LetterOfCredit";
import Convention from "@/models/Convention";
import Consultation from "@/models/Consultation";
import Fournisseur from "@/models/Fournisseur";
import Product from "@/models/Product";
import { Besoin, Campaign } from "@/models";
import { PaginatedResponse } from "@/types/api";
import { ILetterOfCredit } from "@/models/LetterOfCredit";

// Ensure models are registered for populate
void Convention;
void Consultation;
void Fournisseur;
void Product;
void Campaign;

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
    const { page = 1, limit = 10, conventionId } = req.query;

    // Build query
    const query: any = {};
    if (conventionId) {
      query.conventionId = conventionId;
    }

    const total = await LetterOfCredit.countDocuments(query);
    const data = await LetterOfCredit.find(query)
      .populate({
        path: "conventionId",
        populate: [
          { path: "fournisseurId" },
          {
            path: "consultationId",
            populate: {
              path: "besoinsId",
              populate: {
                path: "campaignId",
              },
            },
          },
        ],
      })
      .populate("chargedQuantity.productId")
      .populate("statusHistory.changedBy", "name email")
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
      conventionId,
      lcReference,
      banqueEmetrice,
      amount,
      tolerancePercent,
      deadlines,
      chargedQuantity,
      documents,
    } = req.body;

    // Validate required fields
    if (
      !conventionId ||
      !lcReference ||
      !banqueEmetrice ||
      !amount ||
      !deadlines
    ) {
      return res.status(400).json({
        message: "Missing required fields",
      });
    }

    // Check if LC already exists for this convention
    const existingLC = await LetterOfCredit.findOne({ conventionId });
    if (existingLC) {
      return res.status(400).json({
        message: "A letter of credit already exists for this convention",
      });
    }

    // Create lettre de crédit
    const lettreCredit = await LetterOfCredit.create({
      conventionId,
      lcReference,
      banqueEmetrice,
      amount,
      tolerancePercent: tolerancePercent || 5,
      deadlines,
      chargedQuantity,
      documents: documents || [],
    });

    // Populate before returning
    await lettreCredit.populate([
      {
        path: "conventionId",
        populate: [
          { path: "fournisseurId" },
          {
            path: "consultationId",
            populate: {
              path: "besoinsId",
              populate: { path: "campaignId" },
            },
          },
        ],
      },
      { path: "chargedQuantity.productId" },
    ]);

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

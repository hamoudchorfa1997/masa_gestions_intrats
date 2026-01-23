import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Consultation from "@/models/Consultation";
import Besoin from "@/models/Besoin";
// Import models used in populate to ensure they're registered
import Fournisseur from "@/models/Fournisseur";
import Campaign from "@/models/Campaign";
import Product from "@/models/Product";
import { PaginatedResponse } from "@/types/api";
import { IConsultation } from "@/models/Consultation";

// Ensure models are registered for populate
void Fournisseur;
void Campaign;
void Besoin;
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
  res: NextApiResponse<PaginatedResponse<IConsultation>>,
) {
  try {
    const { page = 1, limit = 10, status, besoinsId } = req.query;

    // Build query
    const query: any = {};
    if (status) {
      query.status = status;
    }
    if (besoinsId) {
      query.besoinsId = besoinsId;
    }
    console.log("Consultation query:", query);

    const total = await Consultation.countDocuments(query);
    const data = await Consultation.find(query)
      .populate({
        path: "besoinsId",
        populate: [{ path: "campaignId" }, { path: "products.productId" }],
      })
      .populate("invitedFournisseurs")
      .populate("selectedFournisseurId")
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
    console.error("Error fetching consultations:", error);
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
      besoinsId,
      launchDateAt,
      submissionOpeningDateAt,
      actualOpeningTimeAt,
      invitedFournisseurs,
    } = req.body;

    // Create consultation with OPEN status
    const consultation = await Consultation.create({
      besoinsId,
      launchDateAt,
      submissionOpeningDateAt,
      actualOpeningTimeAt,
      invitedFournisseurs,
      status: "OPEN",
      offers: [],
    });

    // Update besoin status to CAAM_APPROVED
    await Besoin.findByIdAndUpdate(besoinsId, {
      status: "CAAM_APPROVED",
    });

    return res.status(201).json(consultation);
  } catch (error: any) {
    console.error("Error creating consultation:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Données invalides",
        errors: error.errors,
      });
    }

    return res.status(400).json({
      message: error.message || "Erreur lors de la création de la consultation",
    });
  }
}

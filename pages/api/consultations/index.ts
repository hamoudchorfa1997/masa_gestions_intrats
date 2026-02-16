import type { NextApiRequest, NextApiResponse } from "next";
import mongoose from "mongoose";
import dbConnect from "@/lib/db";
import Consultation from "@/models/Consultation";
import Besoin from "@/models/Besoin";
// Import models used in populate to ensure they're registered
import Fournisseur from "@/models/Fournisseur";
import Product from "@/models/Product";
import Workflow from "@/models/Workflow";
import { PaginatedResponse } from "@/types/api";
import { IConsultation } from "@/models/Consultation";
import { WORKFLOW_STATUS } from "@/constants/status";

// Ensure models are registered for populate
void Fournisseur;
void Besoin;
void Product;
void Workflow;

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
    const { page = 1, limit = 10, besoinsId, status } = req.query;

    // Build query
    const query: any = {};
    if (besoinsId) {
      query.besoinsId = besoinsId;
    }

    // If filtering by status, we need to find workflows with that status first
    let workflowIds: string[] = [];
    if (status) {
      // Support multiple statuses separated by comma
      const statusArray = (status as string).split(",").map(s => s.trim());
      const workflows = await Workflow.find({ 
        status: { $in: statusArray }
      }).select("_id").lean();
      workflowIds = workflows.map((w: any) => w._id.toString());
      query.workflowId = { $in: workflowIds };
    }

    console.log("Consultation query:", query);

    const total = await Consultation.countDocuments(query);
    const data = await Consultation.find(query)
      .populate({
        path: "besoinsId",
        populate: [
          { path: "products.productId" }
        ],
      })
      .populate("invitedFournisseurs")
      .populate("selectedFournisseurId")
      .populate("workflowId")
      .populate("productAttributions.productId")
      .populate("productAttributions.fournisseurId")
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

    // Pre-generate IDs
    const consultationId = new mongoose.Types.ObjectId();
    const workflowId = new mongoose.Types.ObjectId();

    // Determine initial status based on whether fournisseurs are invited
    const hasInvitedFournisseurs =
      invitedFournisseurs && invitedFournisseurs.length > 0;
    const initialStatus = hasInvitedFournisseurs
      ? WORKFLOW_STATUS.FOURNISSEUR_INVITED
      : WORKFLOW_STATUS.CONSULTATION_OPENED;

    // Build workflow history
    const workflowHistory: any[] = [
      {
        status: WORKFLOW_STATUS.CONSULTATION_OPENED,
        changedAt: new Date(),
        entityType: "CONSULTATION",
        entityId: consultationId,
      },
    ];

    // Add FOURNISSEUR_INVITED status if fournisseurs were invited
    if (hasInvitedFournisseurs) {
      workflowHistory.push({
        status: WORKFLOW_STATUS.FOURNISSEUR_INVITED,
        changedAt: new Date(),
        entityType: "CONSULTATION",
        entityId: consultationId,
      });
    }

    // Create workflow with pre-generated ID
    const workflow = await Workflow.create({
      _id: workflowId,
      status: initialStatus,
      currentEntityId: consultationId,
      currentEntityType: "CONSULTATION",
      workflowHistory,
    });

    // Create consultation linked to workflow
    const consultation = await Consultation.create({
      _id: consultationId,
      besoinsId,
      launchDateAt,
      submissionOpeningDateAt,
      actualOpeningTimeAt,
      invitedFournisseurs,
      workflowId: workflow._id,
      offers: [],
      productOffers: [],
      productAttributions: [],
    });

    return res.status(201).json(consultation);
  } catch (error: any) {
    console.error(
      "Error creating consultation - Full error:",
      JSON.stringify(error, null, 2),
    );
    console.error("Error name:", error.name);
    console.error("Error message:", error.message);
    if (error.errors) {
      console.error(
        "Validation errors:",
        JSON.stringify(error.errors, null, 2),
      );
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Données invalides",
        errors: error.errors,
        fullError: error.message,
      });
    }

    return res.status(400).json({
      message: error.message || "Erreur lors de la création de la consultation",
      fullError: String(error),
    });
  }
}

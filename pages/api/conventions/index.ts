import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Convention from "@/models/Convention";
import Consultation from "@/models/Consultation";
import Fournisseur from "@/models/Fournisseur";
import Workflow from "@/models/Workflow";
import { WORKFLOW_STATUS } from "@/constants/status";

// Ensure models are registered for populate
Fournisseur;
Consultation;
Workflow;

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

async function handleGet(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { consultationId } = req.query;

    const query: any = {};
    if (consultationId) {
      query.consultationId = consultationId;
    }

    const conventions = await Convention.find(query)
      .populate("consultationId")
      .populate("fournisseurId")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({ data: conventions });
  } catch (error) {
    console.error("Error fetching conventions:", error);
    return res.status(500).json({
      message: "Erreur lors de la récupération des conventions",
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

async function handlePost(req: NextApiRequest, res: NextApiResponse) {
  try {
    const {
      reference,
      consultationId,
      fournisseurId,
      montantTotal,
      incoterms,
      delais,
      notes,
      createdBy,
    } = req.body;

    // Validate required fields
    if (!reference || !consultationId || !fournisseurId || !montantTotal || !delais) {
      return res.status(400).json({
        message: "Référence, consultation, fournisseur, montant et délais sont requis",
      });
    }

    // Check if consultation exists
    const consultation = await Consultation.findById(consultationId).populate("workflowId");
    if (!consultation) {
      return res.status(404).json({ message: "Consultation non trouvée" });
    }

    // Check if consultation workflow has OFFERS_SELECTED status
    const consultationWorkflow = consultation.workflowId as any;
    if (consultationWorkflow && consultationWorkflow.status !== WORKFLOW_STATUS.OFFERS_SELECTED) {
      return res.status(400).json({
        message: "La consultation doit avoir le statut OFFERS_SELECTED pour créer une convention",
      });
    }

    // Check if convention already exists for this consultation
    const existingConvention = await Convention.findOne({ consultationId });
    if (existingConvention) {
      return res.status(400).json({
        message: "Une convention existe déjà pour cette consultation",
      });
    }

    // Create workflow for convention with CONVENTION_DRAFT status
    const workflow = await Workflow.create({
      status: WORKFLOW_STATUS.CONVENTION_DRAFT,
      workflowHistory: [
        {
          status: WORKFLOW_STATUS.CONVENTION_DRAFT,
          changedAt: new Date(),
          entityType: "Convention",
          changedBy: createdBy,
        },
      ],
    });

    // Create convention
    const convention = await Convention.create({
      reference,
      consultationId,
      fournisseurId,
      montantTotal,
      incoterms,
      delais,
      notes,
      createdBy,
      workflowId: workflow._id,
      documentFiles: [],
    });

    // Update workflow with convention entityId
    await Workflow.findByIdAndUpdate(workflow._id, {
      $set: {
        "workflowHistory.0.entityId": convention._id,
      },
    });

    const populatedConvention = await Convention.findById(convention._id)
      .populate("consultationId")
      .populate("fournisseurId")
      .populate("createdBy", "name email")
      .populate("workflowId");

    return res.status(201).json({
      message: "Convention créée avec succès",
      data: populatedConvention,
    });
  } catch (error) {
    console.error("Error creating convention:", error);
    return res.status(500).json({
      message: "Erreur lors de la création de la convention",
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

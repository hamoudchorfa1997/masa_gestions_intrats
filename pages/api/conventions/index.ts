import type { NextApiRequest, NextApiResponse } from "next";
import mongoose from "mongoose";
import dbConnect from "@/lib/db";
import Convention from "@/models/Convention";
import Consultation from "@/models/Consultation";
import Fournisseur from "@/models/Fournisseur";
import Workflow from "@/models/Workflow";
import { WORKFLOW_STATUS } from "@/constants/status";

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
    const { consultationId, page = 1, limit = 10 } = req.query;

    const query: any = {};
    if (consultationId) {
      query.consultationId = consultationId;
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [conventions, total] = await Promise.all([
      Convention.find(query)
        .populate("fournisseurId")
        .populate("workflowId")
        .populate({
          path: "consultationId",
          populate: [
            {
              path: "besoinsId",
              populate: {
                path: "products.productId",
              },
            },
            {
              path: "productAttributions.fournisseurId",
            },
            {
              path: "productAttributions.productId",
            },
          ],
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Convention.countDocuments(query),
    ]);

    return res.status(200).json({
      data: conventions,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error("Error fetching conventions:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

async function handlePost(req: NextApiRequest, res: NextApiResponse) {
  try {
    const {
      consultationId,
      fournisseurId,
      montantTotal,
      incoterms,
      delais,
      documentFiles,
      notes,
    } = req.body;

    if (!consultationId || !fournisseurId || !montantTotal) {
      return res.status(400).json({
        message: "consultationId, fournisseurId et montantTotal sont requis",
      });
    }

    // Check if consultation exists and has OFFERS_SELECTED or CONVENTION_ADDED status
    const consultation =
      await Consultation.findById(consultationId).populate("workflowId");
    if (!consultation) {
      return res.status(404).json({ message: "Consultation non trouvée" });
    }

    const consultationWorkflow = consultation.workflowId as any;
    const validStatuses = [
      WORKFLOW_STATUS.OFFERS_SELECTED,
      WORKFLOW_STATUS.CONVENTION_ADDED,
    ];
    if (!validStatuses.includes(consultationWorkflow?.status)) {
      return res.status(400).json({
        message:
          "La consultation doit avoir le statut OFFERS_SELECTED ou CONVENTION_ADDED pour créer une convention",
      });
    }

    // Check if a convention already exists for this consultation and fournisseur
    const existingConvention = await Convention.findOne({
      consultationId,
      fournisseurId,
    });

    if (existingConvention) {
      return res.status(400).json({
        message:
          "Une convention existe déjà pour ce fournisseur et cette consultation",
      });
    }

    // Generate reference
    const year = new Date().getFullYear();
    const count = await Convention.countDocuments();
    const reference = `CONV-${year}-${String(count + 1).padStart(4, "0")}`;

    // Pre-generate IDs for both convention and workflow
    const conventionId = new mongoose.Types.ObjectId();
    const workflowId = new mongoose.Types.ObjectId();

    // Create workflow for convention
    const workflow = new Workflow({
      _id: workflowId,
      status: WORKFLOW_STATUS.CONVENTION_ADDED,
      currentEntityId: conventionId,
      currentEntityType: "CONVENTION",
      workflowHistory: [
        {
          status: WORKFLOW_STATUS.CONVENTION_ADDED,
          changedAt: new Date(),
          entityType: "CONVENTION",
          entityId: conventionId,
        },
      ],
    });
    await workflow.save();

    // Update consultation workflow to CONVENTION_ADDED
    await Workflow.findByIdAndUpdate(consultationWorkflow._id, {
      status: WORKFLOW_STATUS.CONVENTION_ADDED,
      currentEntityId: conventionId,
      currentEntityType: "CONVENTION",
      $push: {
        workflowHistory: {
          status: WORKFLOW_STATUS.CONVENTION_ADDED,
          changedAt: new Date(),
          entityType: "CONVENTION",
          entityId: conventionId,
        },
      },
    });

    // Create convention with workflowId
    const convention = new Convention({
      _id: conventionId,
      reference,
      consultationId,
      fournisseurId,
      montantTotal,
      incoterms: incoterms || "FOB",
      delais: delais || { joursAvantChargement: 30, joursAvantReception: 60 },
      documentFiles: documentFiles || [],
      notes,
      workflowId: workflowId,
    });
    await convention.save();

    // Populate response
    const populatedConvention = await Convention.findById(convention._id)
      .populate("fournisseurId")
      .populate("workflowId")
      .populate({
        path: "consultationId",
        populate: {
          path: "besoinsId",
        },
      });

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

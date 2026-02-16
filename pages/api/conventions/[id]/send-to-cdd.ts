import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Convention from "@/models/Convention";
import Workflow from "@/models/Workflow";
import { WORKFLOW_STATUS } from "@/constants/status";

interface PopulatedWorkflow {
  _id: string;
  status: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  await dbConnect();

  const { id } = req.query;

  if (!id || typeof id !== "string") {
    return res.status(400).json({ message: "Invalid ID" });
  }

  if (req.method !== "PATCH") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    // Find convention and its workflow
    const convention = await Convention.findById(id).populate("workflowId");
    
    if (!convention) {
      return res.status(404).json({ message: "Convention non trouvée" });
    }

    const workflow = convention.workflowId as unknown as PopulatedWorkflow;
    
    if (!workflow) {
      return res.status(400).json({ message: "Workflow non trouvé pour cette convention" });
    }

    // Check if convention is in CONVENTION_ADDED status
    if (workflow.status !== WORKFLOW_STATUS.CONVENTION_ADDED) {
      return res.status(400).json({
        message: "La convention doit avoir le statut CONVENTION_ADDED pour être envoyée au CDD",
      });
    }

    // Update workflow status to SENT_TO_CDD
    await Workflow.findByIdAndUpdate(
      workflow._id,
      {
        status: WORKFLOW_STATUS.SENT_TO_CDD,
        $push: {
          workflowHistory: {
            status: WORKFLOW_STATUS.SENT_TO_CDD,
            changedAt: new Date(),
            entityType: "CONVENTION",
            entityId: convention._id,
          },
        },
      }
    );

    return res.status(200).json({
      message: "Convention envoyée au CDD avec succès",
      data: { status: WORKFLOW_STATUS.SENT_TO_CDD },
    });
  } catch (error) {
    console.error("Error sending convention to CDD:", error);
    return res.status(500).json({
      message: "Erreur lors de l'envoi de la convention au CDD",
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Workflow from "@/models/Workflow";
import { IWorkflow } from "@/models/Workflow";
import { PaginatedResponse, ApiError } from "@/types/api";
import Besoin from "@/models/Besoin";
import Consultation from "@/models/Consultation";
import Convention from "@/models/Convention";
import LetterOfCredit from "@/models/LetterOfCredit";
import Reception from "@/models/Reception";

// Ensure models are registered
void Besoin;
void Consultation;
void Convention;
void LetterOfCredit;
void Reception;

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  await dbConnect();

  switch (req.method) {
    case "GET":
      return handleGet(req, res);
    default:
      return res.status(405).json({ message: "Method not allowed" });
  }
}

async function handleGet(
  req: NextApiRequest,
  res: NextApiResponse<PaginatedResponse<IWorkflow> | ApiError>,
) {
  try {
    const { page = 1, limit = 10, status, entityType } = req.query;

    // Build query
    const query: any = {};

    if (status) {
      query.status = status;
    }

    if (entityType) {
      query.currentEntityType = entityType;
    }

    const pageNum = Number(page);
    const limitNum = Number(limit);

    const total = await Workflow.countDocuments(query);

    const workflows = await Workflow.find(query)
      .populate({
        path: "workflowHistory.changedBy",
        select: "name email",
      })
      .limit(limitNum)
      .skip((pageNum - 1) * limitNum)
      .sort({ createdAt: -1 });

    // Populate currentEntityId based on entityType
    const data = await Promise.all(
      workflows.map(async (workflow: any) => {
        const entityTypeMap: Record<string, string> = {
          BESOIN: "Besoin",
          CONSULTATION: "Consultation",
          CONVENTION: "Convention",
          LETTER_OF_CREDIT: "LetterOfCredit",
          RECEPTION: "Reception",
        };

        const modelName = entityTypeMap[workflow.currentEntityType];

        if (modelName) {
          try {
            // Get the model and populate the entity
            let model: any;
            switch (workflow.currentEntityType) {
              case "BESOIN":
                model = Besoin;
                break;
              case "CONSULTATION":
                model = Consultation;
                break;
              case "CONVENTION":
                model = Convention;
                break;
              case "LETTER_OF_CREDIT":
                model = LetterOfCredit;
                break;
              case "RECEPTION":
                model = Reception;
                break;
            }

            if (model) {
              const entity = await model.findById(workflow.currentEntityId);
              return {
                ...workflow.toObject(),
                currentEntityId: entity,
              };
            }
          } catch (err) {
            console.error(`Error populating ${modelName} for workflow:`, err);
          }
        }

        return workflow.toObject();
      }),
    );

    return res.status(200).json({
      data,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error("Error fetching workflows:", error);
    return res.status(500).json({
      message: "Internal server error",
    } as ApiError);
  }
}

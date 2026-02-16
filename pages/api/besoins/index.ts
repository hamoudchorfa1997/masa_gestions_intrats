import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Besoin from "@/models/Besoin";
import Workflow from "@/models/Workflow";
import { PaginatedResponse } from "@/types/api";
import { IBesoin } from "@/models";
import { handlePaginatedApiError } from "@/lib/api-error-handler";
import { WORKFLOW_STATUS } from "@/constants/status";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    await dbConnect();
  } catch (error) {
    return handlePaginatedApiError(error, res, "Failed to connect to database");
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
  res: NextApiResponse<PaginatedResponse<IBesoin>>,
) {
  try {
    const { page = 1, limit = 10, search = "", status } = req.query;

    // Build pipeline - need to join with workflows first for status filtering
    const pipeline: any[] = [
      // Lookup workflow to get status
      {
        $lookup: {
          from: "workflows",
          localField: "workflowId",
          foreignField: "_id",
          as: "workflow",
        },
      },
      {
        $unwind: {
          path: "$workflow",
          preserveNullAndEmptyArrays: true,
        },
      },
    ];

    // Add status filter if provided (filter on workflow.status)
    if (status && typeof status === "string") {
      // Map simple status names to workflow status
      const statusMap: Record<string, string> = {
        "DRAFT": "BESOIN_DRAFT",
        "SENT_TO_CAAM": "BESOIN_SENT_TO_CAAM",
        "BESOIN_DRAFT": "BESOIN_DRAFT",
        "BESOIN_SENT_TO_CAAM": "BESOIN_SENT_TO_CAAM",
      };
      const workflowStatus = statusMap[status] || status;
      pipeline.push({
        $match: { "workflow.status": workflowStatus },
      });
    }

    // Lookup products
    pipeline.push(
      {
        $lookup: {
          from: "products",
          localField: "products.productId",
          foreignField: "_id",
          as: "productsData",
        },
      },
      {
        $addFields: {
          products: {
            $map: {
              input: "$products",
              as: "p",
              in: {
                quantity: "$$p.quantity",
                product: {
                  $arrayElemAt: [
                    {
                      $filter: {
                        input: "$productsData",
                        as: "pd",
                        cond: { $eq: ["$$pd._id", "$$p.productId"] },
                      },
                    },
                    0,
                  ],
                },
              },
            },
          },
        },
      }
    );

    // Add search filter if provided
    if (search) {
      pipeline.push({
        $match: {
          $or: [
            {
              "products.product.name": {
                $regex: search as string,
                $options: "i",
              },
            },
          ],
        },
      });
    }

    // Sorting and pagination
    pipeline.push(
      { $sort: { createdAt: -1 } },
      { $skip: (Number(page) - 1) * Number(limit) },
      { $limit: Number(limit) }
    );

    const data = await Besoin.aggregate(pipeline);

    // Count with same filters
    const countPipeline: any[] = [
      {
        $lookup: {
          from: "workflows",
          localField: "workflowId",
          foreignField: "_id",
          as: "workflow",
        },
      },
      {
        $unwind: {
          path: "$workflow",
          preserveNullAndEmptyArrays: true,
        },
      },
    ];

    if (status && typeof status === "string") {
      const statusMap: Record<string, string> = {
        "DRAFT": "BESOIN_DRAFT",
        "SENT_TO_CAAM": "BESOIN_SENT_TO_CAAM",
        "BESOIN_DRAFT": "BESOIN_DRAFT",
        "BESOIN_SENT_TO_CAAM": "BESOIN_SENT_TO_CAAM",
      };
      const workflowStatus = statusMap[status] || status;
      countPipeline.push({
        $match: { "workflow.status": workflowStatus },
      });
    }

    countPipeline.push({ $count: "total" });

    const countResult = await Besoin.aggregate(countPipeline);
    const total = countResult.length > 0 ? countResult[0].total : 0;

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
    return handlePaginatedApiError(error, res, "Error fetching besoins");
  }
}

async function handlePost(req: NextApiRequest, res: NextApiResponse) {
  try {
    console.log("Creating besoin with data:", req.body);
    
    const { status, ...besoinData } = req.body;
    
    // Map old status to workflow status
    const statusMap: Record<string, string> = {
      "DRAFT": WORKFLOW_STATUS.BESOIN_DRAFT,
      "SENT_TO_CAAM": WORKFLOW_STATUS.BESOIN_SENT_TO_CAAM,
    };
    const workflowStatus = statusMap[status] || WORKFLOW_STATUS.BESOIN_DRAFT;
    
    // Create workflow first
    const workflow = await Workflow.create({
      status: workflowStatus,
      workflowHistory: [
        {
          status: workflowStatus,
          changedAt: new Date(),
          entityType: "Besoin",
        },
      ],
    });
    
    // Create besoin with workflowId
    const besoin = await Besoin.create({
      ...besoinData,
      workflowId: workflow._id,
    });
    
    // Update workflow with besoin entityId
    await Workflow.findByIdAndUpdate(workflow._id, {
      $set: {
        "workflowHistory.0.entityId": besoin._id,
      },
    });
    
    console.log("Besoin created successfully:", besoin);
    return res.status(201).json(besoin);
  } catch (error: any) {
    console.error("Error creating besoin:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        message: "Un besoin avec ce numéro existe déjà",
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

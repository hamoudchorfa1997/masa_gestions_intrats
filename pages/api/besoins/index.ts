import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Besoin from "@/models/Besoin";
import Workflow from "@/models/Workflow";
import { PaginatedResponse } from "@/types/api";
import { IBesoin } from "@/models";
import { handlePaginatedApiError } from "@/lib/api-error-handler";
import { BESOIN_STATUS, WORKFLOW_STATUS } from "@/constants/status";
import Workflow from "@/models/Workflow";
import { getServerSession } from "next-auth";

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

    const pipeline: any = [
      // Lookup products
      {
        $lookup: {
          from: "products",
          localField: "products.productId",
          foreignField: "_id",
          as: "productsData",
        },
      },
      // Lookup workflow
      {
        $lookup: {
          from: "workflows",
          localField: "workflowId",
          foreignField: "_id",
          as: "workflowData",
        },
      },
      // Add fields to map products and extract workflow status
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
          workflowStatus: {
            $arrayElemAt: ["$workflowData.status", 0],
          },
        },
      },
      // Search filter
      ...(search
        ? [
            {
              $match: {
                "products.product.name": {
                  $regex: search as string,
                  $options: "i",
                },
              },
            },
          ]
        : []),
      // Status filter
      ...(status && typeof status === "string"
        ? [{ $match: { workflowStatus: status } }]
        : []),
      // Sort and pagination
      { $sort: { createdAt: -1 } },
      { $skip: (Number(page) - 1) * Number(limit) },
      { $limit: Number(limit) }
    );

    const data = await Besoin.aggregate(pipeline);

    // Count pipeline with same filters
    const countPipeline: any = [
      {
        $lookup: {
          from: "products",
          localField: "products.productId",
          foreignField: "_id",
          as: "productsData",
        },
      },
      {
        $lookup: {
          from: "workflows",
          localField: "workflowId",
          foreignField: "_id",
          as: "workflowData",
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
          workflowStatus: {
            $arrayElemAt: ["$workflowData.status", 0],
          },
        },
      },
      ...(search
        ? [
            {
              $match: {
                "products.product.name": {
                  $regex: search as string,
                  $options: "i",
                },
              },
            },
          ]
        : []),
      ...(status && typeof status === "string"
        ? [{ $match: { workflowStatus: status } }]
        : []),
      { $count: "total" },
    ];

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
    const session = await getServerSession(req, res, {});

    if (!session) {
      return res.status(401).json({ message: "Non authentifié" });
    }

    const { status, ...payload } = req.body;

    //  Create Besoin first
    const besoin = await Besoin.create({
      ...payload,
      createdBy: session.user.id,
    });

    // Create workflow with proper references
    const workflow = await Workflow.create({
      status: status || WORKFLOW_STATUS.BESOIN_DRAFT,
      currentEntityId: besoin._id,
      currentEntityType: "BESOIN",
      workflowHistory: [
        {
          entityType: "BESOIN",
          entityId: besoin._id,
          status: status || WORKFLOW_STATUS.BESOIN_DRAFT,
          changedAt: new Date(),
          changedBy: session.user.id,
        },
      ],
    });

    // Link workflow to besoin
    besoin.workflowId = workflow._id;
    await besoin.save();

    return res.status(201).json(besoin);
  } catch (error: any) {
    return res.status(400).json({ message: error.message });
  }
}

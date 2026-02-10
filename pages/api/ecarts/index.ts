import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Ecart from "@/models/Ecart";
import Product from "@/models/Product";
import Entrepot from "@/models/Entrepot";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  await dbConnect();

  switch (req.method) {
    case "GET":
      return getEcarts(req, res);
    case "POST":
      return createEcart(req, res);
    default:
      return res.status(405).json({ message: "Method not allowed" });
  }
}

// GET /api/ecarts - Get all ecarts with filters and pagination
async function getEcarts(req: NextApiRequest, res: NextApiResponse) {
  try {
    const {
      page = 1,
      limit = 10,
      search = "",
      type,
      status,
      entrepotId,
      referenceDocumentType,
      startDate,
      endDate,
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Build filter
    const filter: any = {};

    if (type) {
      filter.type = type;
    }

    if (status) {
      filter.status = status;
    }

    if (entrepotId) {
      filter.entrepotId = entrepotId;
    }

    if (referenceDocumentType) {
      filter.referenceDocumentType = referenceDocumentType;
    }

    // Date range filter
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) {
        filter.createdAt.$gte = new Date(startDate as string);
      }
      if (endDate) {
        filter.createdAt.$lte = new Date(endDate as string);
      }
    }

    // Search filter
    if (search) {
      const searchRegex = new RegExp(search as string, "i");
      filter.$or = [
        { description: searchRegex },
        { details: searchRegex },
        { "justifications.reason": searchRegex },
      ];
    }

    // Get total count
    const total = await Ecart.countDocuments(filter);

    // Get ecarts with population
    const ecarts = await Ecart.find(filter)
      .populate("createdBy", "fullName email")
      .populate("validatedBy", "fullName email")
      .populate("productId", "name")
      .populate("entrepotId", "name")
      .populate("justifications.submittedBy", "fullName")
      .populate("stockAdjustment.adjustedBy", "fullName")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean();

    return res.status(200).json({
      data: ecarts,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error("Error getting ecarts:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

// POST /api/ecarts - Create new ecart
async function createEcart(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const {
      type,
      referenceDocumentType,
      referenceDocumentId,
      productId,
      entrepotId,
      expectedValue,
      actualValue,
      description,
      details,
    } = req.body;

    // Validate required fields
    if (
      !type ||
      !referenceDocumentType ||
      !referenceDocumentId ||
      expectedValue === undefined ||
      actualValue === undefined ||
      !description
    ) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Calculate discrepancy
    const discrepancyValue = Math.abs(expectedValue - actualValue);
    const discrepancyPercentage =
      expectedValue !== 0 ? (discrepancyValue / expectedValue) * 100 : 0;

    // Create ecart
    const newEcart = new Ecart({
      type,
      referenceDocumentType,
      referenceDocumentId,
      productId: productId || null,
      entrepotId: entrepotId || null,
      expectedValue,
      actualValue,
      discrepancyValue,
      discrepancyPercentage,
      description,
      details: details || "",
      status: "PENDING",
      createdBy: session.user.id,
      status_history: [
        {
          status: "PENDING",
          changedBy: session.user.id,
          changedAt: new Date(),
          reason: "Ecart created",
        },
      ],
    });

    await newEcart.save();

    // Populate the created ecart
    await newEcart.populate([
      { path: "createdBy", select: "fullName email" },
      { path: "productId", select: "name" },
      { path: "entrepotId", select: "name" },
    ]);

    return res.status(201).json({ data: newEcart });
  } catch (error) {
    console.error("Error creating ecart:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

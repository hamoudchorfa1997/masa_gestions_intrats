import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Besoin from "@/models/Besoin";
import Product from "@/models/Product";
import Workflow from "@/models/Workflow";
import { getServerSession } from "next-auth";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  await dbConnect();

  const { id } = req.query;

  if (!id || typeof id !== "string") {
    return res.status(400).json({ message: "Invalid ID" });
  }

  switch (req.method) {
    case "GET":
      return handleGet(id, res);
    case "PUT":
      return handlePut(id, req, res);

    default:
      return res.status(405).json({ message: "Method not allowed" });
  }
}

async function handleGet(id: string, res: NextApiResponse) {
  try {
    console.log("Fetching besoin with ID:", id);

    // Ensure models are registered
    const _ = Product;

    const besoin = await Besoin.findById(id)
      .populate("products.productId")
      .populate({
        path: "workflowId",
        populate: {
          path: "workflowHistory.changedBy",
          select: "name email",
        },
      })
      .lean();

    if (!besoin) {
      console.log("Besoin not found");
      return res.status(404).json({ message: "Besoin non trouvé" });
    }

    console.log("Besoin found successfully");
    return res.status(200).json(besoin);
  } catch (error) {
    console.error("Error fetching besoin:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

async function handlePut(
  id: string,
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    const session = await getServerSession(req, res, {});

    if (!session) {
      return res.status(401).json({ message: "Non authentifié" });
    }

    const { status, ...besoinData } = req.body;

    // Find the besoin first
    const existingBesoin = await Besoin.findById(id);
    if (!existingBesoin) {
      return res.status(404).json({ message: "Besoin non trouvé" });
    }

    // Update workflow status if provided
    if (status && existingBesoin.workflowId) {
      const workflow = await Workflow.findById(existingBesoin.workflowId);
      if (workflow) {
        workflow.status = status;
        workflow.workflowHistory.push({
          entityType: "BESOIN",
          entityId: existingBesoin._id,
          status: status,
          changedAt: new Date(),
          changedBy: session.user.id,
        });
        await workflow.save();
      }
    }

    // Update besoin
    const besoin = await Besoin.findByIdAndUpdate(id, besoinData, {
      new: true,
      runValidators: true,
    })
      .populate("products.productId")
      .populate("workflowId");

    if (!besoin) {
      return res.status(404).json({ message: "Besoin non trouvé" });
    }

    return res.status(200).json(besoin);
  } catch (error: any) {
    console.error("Error updating besoin:", error);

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
      message: error.message || "Erreur lors de la mise à jour",
    });
  }
}

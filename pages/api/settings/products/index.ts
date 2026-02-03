import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Product from "@/models/Product";
import { PaginatedResponse } from "@/types/api";
import { IProduct } from "@/models";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  await dbConnect();

  switch (req.method) {
    case "GET":
      return handleGet(req, res);
    case "POST":
      return handlePost(req, res);
    case "PUT":
      return handlePut(req,res);
    default:
      return res.status(405).json({ message: "Method not allowed" });
  }
}

async function handleGet(
  req: NextApiRequest,
  res: NextApiResponse<PaginatedResponse<IProduct>>
) {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;
    // Build search query
    const query = search
      ? {
          $or: [
            { name: new RegExp(search as string, "i") },
            { unit: new RegExp(search as string, "i") },
          ],
        }
      : {};

    const total = await Product.countDocuments(query);
    const data = await Product.find(query)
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
    console.error("Error fetching Products:", error);
    return res.status(500).json({
      message: "Internal server error",
      data: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
    } as any);
  }
}

async function handlePost(req: NextApiRequest, res: NextApiResponse) {
  try {
    const product = await Product.create(req.body);
    return res.status(201).json(Product);
  } catch (error: any) {
    console.error("Error creating Product:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        message: "Un Product avec ce numéro existe déjà",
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


async function handlePut(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { id, ...updateData } = req.body;

    if (!id) {
      return res.status(400).json({ message: "ID est requis" });
    }

    const product = await Product.findByIdAndUpdate(
      id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!product) {
      return res.status(404).json({ message: "Produit non trouvé" });
    }

    return res.status(200).json(product);
  } catch (error: any) {
    console.error("Error updating product:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        message: "Un produit avec ce nom existe déjà",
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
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

    if(req.method === "PUT") {
        return handlePut(req,res);
    } else {
        return res.status(405).json({ message: "Method not allowed" });
  }
}


async function handlePut(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { id } = req.query;
    const updatedData = req.body;

    console.log("req", req)
    if (!id) {
      return res.status(400).json({ message: "ID est requis" });
    }

    const product = await Product.updateOne({_id: id}, updatedData);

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
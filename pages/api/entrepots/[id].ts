import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Entrepot from "@/models/Entrepot";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  await dbConnect();

  switch (req.method) {
    case "GET":
      return handleGet(req, res);
    case "PUT":
      return handlePut(req, res);
    default:
      return res.status(405).json({ message: "Method not allowed" });
  }
}

async function handleGet(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { id } = req.query;

    console.log("Fetching entrepot with id:", id);

    if (!id || typeof id !== "string") {
      return res.status(400).json({ message: "ID invalide" });
    }

    const entrepot = await Entrepot.findById(id);

    if (!entrepot) {
      return res.status(404).json({ message: "Entrepot non trouvé" });
    }

    return res.status(200).json(entrepot);
  } catch (error) {
    console.error("Error fetching entrepot:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}
async function handlePut(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { id } = req.query;
    const data = req.body;

    if (!id || typeof id !== "string") {
      return res.status(400).json({ message: "ID invalide" });
    }

    const updatedEntrepot = await Entrepot.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });

    if (!updatedEntrepot) {
      return res.status(404).json({ message: "Entrepot non trouvé" });
    }

    return res.status(200).json(updatedEntrepot);
  } catch (error) {
    console.error("Error updating entrepot:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

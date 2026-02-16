import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Convention from "@/models/Convention";
import Consultation from "@/models/Consultation";
import Fournisseur from "@/models/Fournisseur";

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

async function handleGet(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { consultationId } = req.query;

    const query: any = {};
    if (consultationId) {
      query.consultationId = consultationId;
    }

    const conventions = await Convention.find(query)
      .populate("fournisseurId")
      .populate({
        path: "consultationId",
        populate: {
          path: "besoinsId",
        },
      })
      .lean();

    return res.status(200).json({ data: conventions });
  } catch (error) {
    console.error("Error fetching conventions:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

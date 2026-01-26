import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Institution from "@/models/Institution";
import { IInstitution } from "@/models/Institution";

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
  res: NextApiResponse<IInstitution[]>,
) {
  try {
    const institutions = await Institution.find({ isActive: true }).sort({
      name: 1,
    });
    return res.status(200).json(institutions);
  } catch (error) {
    console.error("Error fetching institutions:", error);
    return res.status(500).json([]);
  }
}

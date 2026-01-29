import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Role from "@/models/Role";
import { IRole } from "@/models/Role";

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

async function handleGet(req: NextApiRequest, res: NextApiResponse<IRole[]>) {
  try {
    const roles = await Role.find().sort({ name: 1 });
    return res.status(200).json(roles);
  } catch (error) {
    console.error("Error fetching roles:", error);
    return res.status(500).json([]);
  }
}

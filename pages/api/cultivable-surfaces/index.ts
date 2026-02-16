import dbConnect from "@/lib/db";
import CultivableSurface from "@/models/CultivableSurface";
import { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method === "GET") {
    await handleGet(req, res);
  } else if (req.method === "POST") {
    await handlePost(req, res);
  } else {
    res.status(405).json({ message: "Method not allowed" });
  }
}

async function handleGet(req: NextApiRequest, res: NextApiResponse) {
  try {
    await dbConnect();

    const { page = 1, limit = 10, search = "" } = req.query;

    const query = search
      ? {
          $or: [
            { name: new RegExp(search as string, "i") },
            { location: new RegExp(search as string, "i") },
          ],
        }
      : {};

    const cultivableSurfaces = await CultivableSurface.find(query)
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));
    res.status(200).json({
      data: cultivableSurfaces,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: cultivableSurfaces.length,
        totalPages: Math.ceil(cultivableSurfaces.length / Number(limit)),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
}

async function handlePost(req: NextApiRequest, res: NextApiResponse) {
  try {
    await dbConnect();

    const cultivableSurface = new CultivableSurface(req.body);
    await cultivableSurface.save();

    res.status(201).json({ data: cultivableSurface });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
}

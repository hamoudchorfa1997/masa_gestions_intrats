import { NextApiRequest, NextApiResponse } from "next";
import { generatePresignedDownloadUrl, apiPathToS3Key } from "@/lib/s3-server";

/**
 * API route to serve files from S3 using presigned URLs
 * GET /api/files/codeRoute/images/123-image.jpg
 * Redirects to presigned S3 URL
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { path } = req.query;
    if (!path || !Array.isArray(path)) {
      return res.status(400).json({ error: "Invalid file path" });
    }

    // Construct full API path
    const apiPath = `/api/files/${path.join("/")}`;

    // Convert API path to S3 key
    const s3Key = apiPathToS3Key(apiPath);

    // Generate presigned download URL
    const downloadUrl = await generatePresignedDownloadUrl(s3Key);

    // Redirect to presigned URL
    return res.redirect(302, downloadUrl);
  } catch (error) {
    console.error("Error serving file:", error);
    return res.status(500).json({
      error: "Failed to serve file",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

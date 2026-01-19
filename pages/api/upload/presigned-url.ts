import { NextApiRequest, NextApiResponse } from "next";
import {
  uploadFileToS3,
  generateS3Key,
  s3KeyToApiPath,
  getFileTypeFromMime,
} from "@/lib/s3-server";
import formidable from "formidable";
import fs from "fs";

// Disable body parser to handle file upload
export const config = {
  api: {
    bodyParser: false,
  },
};

interface UploadResponse {
  fileUrl: string; // API path to access the file
  key: string; // S3 key
  fileName: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    // Parse multipart form data
    const form = formidable({
      maxFileSize: 50 * 1024 * 1024, // 50MB max
    });

    const [fields, files] = await form.parse(req);

    // Extract metadata from fields
    const resourceType = fields.resourceType?.[0] || "codeRoute";
    const subFolder = fields.subFolder?.[0];

    // Get uploaded file
    const uploadedFile = files.file?.[0];
    if (!uploadedFile) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // Validate file type
    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/gif",
      "image/webp",
      "audio/mpeg",
      "audio/mp3",
      "audio/wav",
      "audio/ogg",
      "video/mp4",
      "video/webm",
      "application/pdf",
    ];

    const fileType = uploadedFile.mimetype || "";
    if (!allowedTypes.includes(fileType)) {
      return res.status(400).json({
        error: `File type ${fileType} not allowed`,
      });
    }

    // Determine file type category
    const fileCategory = getFileTypeFromMime(fileType);

    // Generate S3 key
    const s3Key = generateS3Key(
      resourceType,
      fileCategory,
      uploadedFile.originalFilename || "file",
      subFolder
    );

    // Read file buffer
    const fileBuffer = fs.readFileSync(uploadedFile.filepath);

    // Upload to S3 (server-side, no CORS needed!)
    await uploadFileToS3(s3Key, fileBuffer, fileType);

    // Clean up temp file
    fs.unlinkSync(uploadedFile.filepath);

    // Generate API path for accessing the file
    const fileUrl = s3KeyToApiPath(s3Key);

    const response: UploadResponse = {
      fileUrl,
      key: s3Key,
      fileName: uploadedFile.originalFilename || "file",
    };

    return res.status(200).json(response);
  } catch (error) {
    console.error("Error in upload API:", error);
    return res.status(500).json({
      error: "Failed to upload file",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

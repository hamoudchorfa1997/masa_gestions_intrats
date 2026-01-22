import { NextApiRequest, NextApiResponse } from "next";
import {
  uploadFileToS3,
  generateS3Key,
  s3KeyToApiPath,
  getFileTypeFromMime,
} from "@/lib/s3-server";
import {
  uploadFileToLocal,
  generateFileKey,
  keyToPublicUrl,
  getFileTypeFromMime as getFileTypeFromMimeLocal,
} from "@/lib/local-storage";
import formidable from "formidable";
import fs from "fs";

// Check if S3 is configured
const isS3Configured = () => {
  return !!(
    process.env.S3_ENDPOINT &&
    process.env.AWS_ACCESS_KEY_ID &&
    process.env.AWS_SECRET_ACCESS_KEY &&
    process.env.AWS_S3_BUCKET_NAME
  );
};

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
      // Office documents
      "application/msword", // .doc
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx
      "application/vnd.ms-excel", // .xls
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
    ];

    const fileType = uploadedFile.mimetype || "";
    if (!allowedTypes.includes(fileType)) {
      return res.status(400).json({
        error: `File type ${fileType} not allowed`,
      });
    }

    // Determine file type category
    const fileCategory = getFileTypeFromMime(fileType);

    // Read file buffer
    const fileBuffer = fs.readFileSync(uploadedFile.filepath);

    let fileUrl: string;
    let fileKey: string;

    // Check if S3 is configured, otherwise use local storage
    if (isS3Configured()) {
      console.log("Using S3 storage...");
      
      // Generate S3 key
      const s3Key = generateS3Key(
        resourceType,
        fileCategory,
        uploadedFile.originalFilename || "file",
        subFolder
      );

      // Upload to S3 (server-side, no CORS needed!)
      await uploadFileToS3(s3Key, fileBuffer, fileType);

      // Generate API path for accessing the file
      fileUrl = s3KeyToApiPath(s3Key);
      fileKey = s3Key;
    } else {
      console.log("S3 not configured, using local storage...");
      
      // Generate file key (same pattern as S3)
      const localKey = generateFileKey(
        resourceType,
        fileCategory,
        uploadedFile.originalFilename || "file",
        subFolder
      );

      // Upload to local storage (public/uploads directory)
      await uploadFileToLocal(localKey, fileBuffer, fileType);

      // Generate public URL for accessing the file
      fileUrl = keyToPublicUrl(localKey);
      fileKey = localKey;
    }

    // Clean up temp file
    fs.unlinkSync(uploadedFile.filepath);

    const response: UploadResponse = {
      fileUrl,
      key: fileKey,
      fileName: uploadedFile.originalFilename || "file",
    };

    return res.status(200).json(response);
  } catch (error) {
    console.error("Error in upload API:", error);
    // Log full error details for debugging
    if (error instanceof Error) {
      console.error("Error name:", error.name);
      console.error("Error message:", error.message);
      console.error("Error stack:", error.stack);
    }
    return res.status(500).json({
      error: "Failed to upload file",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

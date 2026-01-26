// Server-side S3 utilities for presigned URLs
// This file should ONLY be used on the backend (API routes)

import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// Server-side S3 client (credentials from server environment)
const getS3Client = () => {
  const endpoint = process.env.S3_ENDPOINT;
  const region = process.env.AWS_REGION || "fra1";
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID || "";
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY || "";

  if (!endpoint || !accessKeyId || !secretAccessKey) {
    throw new Error("S3 configuration missing in server environment");
  }

  return new S3Client({
    endpoint: endpoint,
    region: region,
    credentials: {
      accessKeyId: accessKeyId,
      secretAccessKey: secretAccessKey,
    },
    forcePathStyle: false,
  });
};

const getBucketName = () => {
  const bucketName = process.env.AWS_S3_BUCKET_NAME;
  if (!bucketName) {
    throw new Error("S3 bucket name not configured");
  }
  return bucketName;
};

/**
 * Upload a file to S3 (server-side)
 * @param key - The S3 key (path) where the file will be stored
 * @param fileBuffer - The file buffer
 * @param contentType - MIME type of the file
 * @returns Promise<void>
 */
export async function uploadFileToS3(
  key: string,
  fileBuffer: Buffer,
  contentType: string
): Promise<void> {
  try {
    const s3Client = getS3Client();
    const bucketName = getBucketName();

    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: key,
      Body: fileBuffer,
      ContentType: contentType,
      ACL: "public-read", // Make uploaded files publicly readable
    });

    await s3Client.send(command);
  } catch (error) {
    console.error("Error uploading file to S3:", error);
    throw new Error("Failed to upload file to S3");
  }
}

/**
 * Generate a presigned URL for uploading a file to S3
 * @param key - The S3 key (path) where the file will be stored
 * @param contentType - MIME type of the file
 * @param expiresIn - URL expiration time in seconds (default: 15 minutes)
 * @returns Presigned URL for upload
 */
export async function generatePresignedUploadUrl(
  key: string,
  contentType: string,
  expiresIn: number = 900 // 15 minutes
): Promise<string> {
  try {
    const s3Client = getS3Client();
    const bucketName = getBucketName();

    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: key,
      ContentType: contentType,
      ACL: "public-read", // Make uploaded files publicly readable
    });

    const presignedUrl = await getSignedUrl(s3Client, command, {
      expiresIn,
    });

    return presignedUrl;
  } catch (error) {
    console.error("Error generating presigned upload URL:", error);
    throw new Error("Failed to generate presigned upload URL");
  }
}

/**
 * Generate a presigned URL for downloading a file from S3
 * @param key - The S3 key (path) of the file
 * @param expiresIn - URL expiration time in seconds (default: 1 hour)
 * @returns Presigned URL for download
 */
export async function generatePresignedDownloadUrl(
  key: string,
  expiresIn: number = 3600 // 1 hour
): Promise<string> {
  try {
    const s3Client = getS3Client();
    const bucketName = getBucketName();

    const command = new GetObjectCommand({
      Bucket: bucketName,
      Key: key,
    });

    const presignedUrl = await getSignedUrl(s3Client, command, {
      expiresIn,
    });

    return presignedUrl;
  } catch (error) {
    console.error("Error generating presigned download URL:", error);
    throw new Error("Failed to generate presigned download URL");
  }
}

/**
 * Generate a unique S3 key for a file
 * @param resourceType - Resource type (e.g., 'codeRoute', 'questions')
 * @param fileType - File type category (e.g., 'images', 'audio', 'videos')
 * @param fileName - Original file name
 * @param subFolder - Optional subfolder (e.g., 'fr', 'ar' for audio)
 * @returns S3 key
 */
export function generateS3Key(
  resourceType: string,
  fileType: string,
  fileName: string,
  subFolder?: string
): string {
  const timestamp = Date.now();
  const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, "_");
  const uniqueFileName = `${timestamp}-${sanitizedFileName}`;

  if (subFolder) {
    return `${resourceType}/${fileType}/${subFolder}/${uniqueFileName}`;
  }

  return `${resourceType}/${fileType}/${uniqueFileName}`;
}

/**
 * Generate API path from S3 key
 * @param s3Key - S3 key
 * @returns API path (e.g., /api/files/codeRoute/images/123-image.jpg)
 */
export function s3KeyToApiPath(s3Key: string): string {
  return `/api/files/${s3Key}`;
}

/**
 * Extract S3 key from API path
 * @param apiPath - API path (e.g., /api/files/codeRoute/images/123-image.jpg)
 * @returns S3 key
 */
export function apiPathToS3Key(apiPath: string): string {
  // Remove /api/files/ prefix
  return apiPath.replace(/^\/api\/files\//, "");
}

/**
 * Determine file type category from MIME type
 * @param mimeType - MIME type
 * @returns File type category
 */
export function getFileTypeFromMime(mimeType: string): string {
  if (mimeType.startsWith("image/")) return "images";
  if (mimeType.startsWith("video/")) return "videos";
  if (mimeType.startsWith("audio/")) return "audio";

  // Document types
  const documentTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ];
  if (documentTypes.includes(mimeType)) return "documents";

  return "files";
}

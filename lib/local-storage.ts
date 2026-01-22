// Local file storage utilities for development/testing
// Alternative to S3 when cloud storage is not configured
import fs from "fs";
import path from "path";

/**
 * Upload a file to local storage (public/uploads directory)
 * @param key - The file path (e.g., 'codeRoute/images/123-image.jpg')
 * @param fileBuffer - The file buffer
 * @param contentType - MIME type of the file (not used for local storage, but kept for compatibility)
 * @returns Promise<void>
 */
export async function uploadFileToLocal(
  key: string,
  fileBuffer: Buffer,
  contentType: string
): Promise<void> {
  try {
    // Create the full path: public/uploads/{key}
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    const filePath = path.join(uploadDir, key);
    const fileDir = path.dirname(filePath);

    // Create directory if it doesn't exist (recursive)
    if (!fs.existsSync(fileDir)) {
      fs.mkdirSync(fileDir, { recursive: true });
    }

    // Write file to disk
    fs.writeFileSync(filePath, fileBuffer);
    
    console.log(`File uploaded to local storage: ${filePath}`);
  } catch (error) {
    console.error("Error uploading file to local storage:", error);
    throw new Error("Failed to upload file to local storage");
  }
}

/**
 * Generate a unique key for a file (same pattern as S3)
 * @param resourceType - Resource type (e.g., 'codeRoute', 'consultations')
 * @param fileType - File type category (e.g., 'images', 'audio', 'videos')
 * @param fileName - Original file name
 * @param subFolder - Optional subfolder
 * @returns File key
 */
export function generateFileKey(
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
 * Generate public URL from file key
 * @param key - File key
 * @returns Public URL (e.g., /uploads/codeRoute/images/123-image.jpg)
 */
export function keyToPublicUrl(key: string): string {
  return `/uploads/${key}`;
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

/**
 * Check if a file exists in local storage
 * @param key - File key
 * @returns Boolean indicating if file exists
 */
export function fileExists(key: string): boolean {
  const filePath = path.join(process.cwd(), "public", "uploads", key);
  return fs.existsSync(filePath);
}

/**
 * Delete a file from local storage
 * @param key - File key
 * @returns Promise<void>
 */
export async function deleteFileFromLocal(key: string): Promise<void> {
  try {
    const filePath = path.join(process.cwd(), "public", "uploads", key);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(`File deleted from local storage: ${filePath}`);
    }
  } catch (error) {
    console.error("Error deleting file from local storage:", error);
    throw new Error("Failed to delete file from local storage");
  }
}

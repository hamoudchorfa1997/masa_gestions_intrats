import { NextApiRequest, NextApiResponse } from "next";
import fs from "fs";
import path from "path";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { id, filename } = req.query;

    if (!id || !filename || typeof id !== "string" || typeof filename !== "string") {
      return res.status(400).json({ error: "Invalid consultation ID or filename" });
    }

    // Construct the directory path where files are stored
    const uploadDir = path.join(
      process.cwd(),
      "public",
      "uploads",
      "consultations",
      "documents",
      id
    );

    // Check if directory exists
    if (!fs.existsSync(uploadDir)) {
      return res.status(404).json({ error: "Consultation documents directory not found" });
    }

    // Read all files in the directory
    const files = fs.readdirSync(uploadDir);

    // Find a file that ends with the requested filename
    // This handles the timestamp prefix (e.g., 1770121202776-filename.pdf)
    const matchingFile = files.find(file => {
      // Match files that end with the original filename
      // Also handle sanitized versions (spaces/special chars replaced with _)
      const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.-]/g, "_");
      return file.endsWith(filename) || file.endsWith(sanitizedFilename);
    });

    if (!matchingFile) {
      console.error(`File not found. Looking for: ${filename}, Available files:`, files);
      return res.status(404).json({ 
        error: "File not found",
        details: `No file matching ${filename} in consultation ${id}`
      });
    }

    // Construct the full file path
    const filePath = path.join(uploadDir, matchingFile);

    // Get file stats for content length
    const stat = fs.statSync(filePath);

    // Determine content type based on file extension
    const ext = path.extname(matchingFile).toLowerCase();
    const contentTypeMap: Record<string, string> = {
      ".pdf": "application/pdf",
      ".doc": "application/msword",
      ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ".xls": "application/vnd.ms-excel",
      ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    };

    const contentType = contentTypeMap[ext] || "application/octet-stream";

    // Set headers
    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Length", stat.size);
    res.setHeader("Content-Disposition", `inline; filename="${filename}"`);

    // Stream the file
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
  } catch (error) {
    console.error("Error serving consultation document:", error);
    return res.status(500).json({
      error: "Failed to serve file",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

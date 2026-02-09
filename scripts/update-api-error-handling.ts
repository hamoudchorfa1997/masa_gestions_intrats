#!/usr/bin/env node
/**
 * Script to add error handling to MongoDB connection calls in API endpoints
 *
 * Usage: npx ts-node scripts/update-api-error-handling.ts
 *
 * This script:
 * 1. Finds all API endpoints with unprotected dbConnect() calls
 * 2. Wraps them in try/catch blocks
 * 3. Adds proper error handler imports and usage
 */

import fs from "fs";
import path from "path";
import { glob } from "glob";

const API_DIR = path.join(process.cwd(), "pages/api");

interface UpdateResult {
  file: string;
  updated: boolean;
  reason?: string;
}

const IMPORT_STATEMENT =
  'import { handlePaginatedApiError, handleApiError } from "@/lib/api-error-handler";';

async function findApiFiles(): Promise<string[]> {
  const pattern = path.join(API_DIR, "**/*.ts");
  return glob(pattern);
}

function hasErrorHandlerImport(content: string): boolean {
  return content.includes("api-error-handler");
}

function hasProtectedDbConnect(content: string): boolean {
  // Check if dbConnect is wrapped in try/catch at handler level
  return /try\s*{\s*await dbConnect\(\)/.test(content);
}

function addErrorHandling(content: string): string {
  // Check if already updated
  if (hasErrorHandlerImport(content)) {
    return content;
  }

  // Add import if not present
  let updated = content;
  if (!updated.includes("api-error-handler")) {
    // Add after the last import
    const lastImportMatch = content.lastIndexOf("import ");
    if (lastImportMatch !== -1) {
      const endOfLine = content.indexOf("\n", lastImportMatch);
      const insertPoint = endOfLine + 1;
      updated =
        updated.slice(0, insertPoint) +
        `import { handlePaginatedApiError, handleApiError } from "@/lib/api-error-handler";\n` +
        updated.slice(insertPoint);
    }
  }

  // Wrap initial dbConnect in try/catch
  const dbConnectPattern = /^\s*await dbConnect\(\);/m;
  if (dbConnectPattern.test(updated)) {
    updated = updated.replace(
      dbConnectPattern,
      `  try {
    await dbConnect();
  } catch (error) {
    return handleApiError(error, res, "Failed to connect to database");
  }`,
    );
  }

  return updated;
}

async function processFile(filePath: string): Promise<UpdateResult> {
  try {
    const content = fs.readFileSync(filePath, "utf-8");

    // Skip if already has error handling
    if (hasErrorHandlerImport(content) && hasProtectedDbConnect(content)) {
      return {
        file: filePath.replace(process.cwd(), ""),
        updated: false,
        reason: "Already has error handling",
      };
    }

    // Skip if no dbConnect call
    if (!content.includes("await dbConnect()")) {
      return {
        file: filePath.replace(process.cwd(), ""),
        updated: false,
        reason: "No dbConnect call found",
      };
    }

    const updated = addErrorHandling(content);

    // Only write if actually changed
    if (updated !== content) {
      fs.writeFileSync(filePath, updated, "utf-8");
      return {
        file: filePath.replace(process.cwd(), ""),
        updated: true,
      };
    }

    return {
      file: filePath.replace(process.cwd(), ""),
      updated: false,
      reason: "No changes needed",
    };
  } catch (error) {
    return {
      file: filePath.replace(process.cwd(), ""),
      updated: false,
      reason: `Error: ${(error as Error).message}`,
    };
  }
}

async function main() {
  console.log("🔍 Finding API endpoint files...\n");

  const files = await findApiFiles();
  console.log(`Found ${files.length} API files\n`);

  const results: UpdateResult[] = [];

  for (const file of files) {
    const result = await processFile(file);
    results.push(result);

    if (result.updated) {
      console.log(`✅ Updated: ${result.file}`);
    } else {
      console.log(`⏭️  Skipped: ${result.file} (${result.reason})`);
    }
  }

  console.log("\n📊 Summary:");
  const updated = results.filter((r) => r.updated);
  console.log(`✅ Updated: ${updated.length} files`);
  console.log(`⏭️  Skipped: ${results.length - updated.length} files`);

  if (updated.length > 0) {
    console.log("\n📝 Updated files:");
    updated.forEach((r) => console.log(`  - ${r.file}`));
  }
}

main().catch(console.error);

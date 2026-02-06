import type { NextApiRequest, NextApiResponse } from "next";
import connectDB from "@/lib/db";
import Stock from "@/models/Stock";
import StockLot from "@/models/StockLot";
import { generateLotId } from "@/lib/lot-utils";

interface MigrationResponse {
  success: boolean;
  message: string;
  stats: {
    totalProcessed: number;
    lotsCreated: number;
    skipped: number;
    errors: number;
  };
  details?: string[];
  errors?: Array<{ stock: string; error: string }>;
}

/**
 * POST /api/admin/migrate/to-lots
 *
 * Migrates existing stock data to lot-based tracking system.
 * Only accessible by authenticated admin users.
 *
 * This endpoint:
 * 1. Finds all stock records with quantity > 0
 * 2. Creates migration lots for each
 * 3. Updates lastRecalculatedAt timestamp
 * 4. Returns migration statistics
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<MigrationResponse>,
) {
  // Only POST allowed
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed. Use POST.",
      stats: { totalProcessed: 0, lotsCreated: 0, skipped: 0, errors: 0 },
    });
  }

  try {
    // Connect to database
    await connectDB();

    const details: string[] = [];
    const errors: Array<{ stock: string; error: string }> = [];
    let lotsCreated = 0;
    let skipped = 0;

    // Start migration
    details.push("🔄 Starting migration...");

    // Get all stock records
    const stocks = await Stock.find({});
    const totalProcessed = stocks.length;
    details.push(`📊 Found ${stocks.length} stock records`);

    // Process each stock
    for (const stock of stocks) {
      try {
        // Skip if no quantity
        if (!stock.actualQuantity || stock.actualQuantity <= 0) {
          skipped++;
          continue;
        }

        // Check if reception lot already exists
        const existingLot = await StockLot.findOne({
          entrepotId: stock.entrepotId,
          productId: stock.productId,
          sourceType: "RECEPTION",
        });

        if (existingLot) {
          skipped++;
          continue;
        }

        // Generate lot ID and create reception lot
        const lotId = generateLotId();

        const newLot = new StockLot({
          lotId,
          entrepotId: stock.entrepotId,
          productId: stock.productId,
          quantity: stock.actualQuantity,
          sourceType: "RECEPTION",
          sourceId: stock._id,
          sourceDetails: {
            receptionDate: stock.createdAt || new Date(),
          },
          enteredAt: stock.createdAt || new Date(),
          qualityStatus: "GOOD",
        });

        await newLot.save();

        // Update stock timestamp
        stock.lastRecalculatedAt = new Date();
        await stock.save();

        lotsCreated++;
        details.push(
          `✅ Created lot ${lotId} for product ${stock.productId?.toString() || "unknown"}`,
        );
      } catch (error: any) {
        errors.push({
          stock: `${stock.entrepotId}/${stock.productId}`,
          error: error.message,
        });
      }
    }

    details.push(`✅ Migration complete`);
    details.push(`   - Lots created: ${lotsCreated}`);
    details.push(`   - Records skipped: ${skipped}`);
    details.push(`   - Errors: ${errors.length}`);

    return res.status(200).json({
      success: errors.length === 0,
      message:
        errors.length === 0
          ? "Migration completed successfully"
          : `Migration completed with ${errors.length} error(s)`,
      stats: {
        totalProcessed,
        lotsCreated,
        skipped,
        errors: errors.length,
      },
      details,
      ...(errors.length > 0 && { errors }),
    });
  } catch (error: any) {
    console.error("Migration error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Migration failed",
      stats: { totalProcessed: 0, lotsCreated: 0, skipped: 0, errors: 1 },
      details: ["❌ Fatal error during migration"],
      errors: [{ stock: "system", error: error.message }],
    });
  }
}

/**
 * Data Migration Script for Lot-Based Tracking System
 *
 * This script migrates existing stock data to the new lot-based tracking system.
 * For each existing stock record with quantity > 0, it creates a corresponding lot.
 *
 * Run this script once after deploying the new system.
 *
 * Usage:
 * ```
 * npx ts-node scripts/migrate-to-lots.ts
 * ```
 */

import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Stock from "@/models/Stock";
import StockLot from "@/models/StockLot";
import { generateLotId } from "@/lib/lot-utils";

interface IMigrationStats {
  totalStockRecords: number;
  migratedLots: number;
  skippedRecords: number;
  errors: Array<{ entrepotId: string; productId: string; error: string }>;
  duration: number;
}

async function migrateToLots(): Promise<IMigrationStats> {
  const startTime = Date.now();
  const stats: IMigrationStats = {
    totalStockRecords: 0,
    migratedLots: 0,
    skippedRecords: 0,
    errors: [],
    duration: 0,
  };

  try {
    console.log("🔄 Starting data migration to lot-based tracking system...\n");

    await connectDB();
    console.log("✅ Connected to database\n");

    // Get all stock records
    const stocks = await Stock.find({});
    stats.totalStockRecords = stocks.length;

    console.log(`📊 Found ${stocks.length} stock records to process\n`);

    // Process each stock record
    for (const stock of stocks) {
      try {
        // Skip stocks with no quantity
        if (stock.actualQuantity <= 0) {
          stats.skippedRecords++;
          continue;
        }

        // Check if lot already exists for this stock
        const existingLot = await StockLot.findOne({
          entrepotId: stock.entrepotId,
          productId: stock.productId,
          sourceType: "MIGRATION",
        });

        if (existingLot) {
          console.log(
            `⏭️  Skipping ${stock.productId} in warehouse ${stock.entrepotId} - lot already exists`,
          );
          stats.skippedRecords++;
          continue;
        }

        // Generate lot ID
        const lotId = generateLotId();

        // Create migration lot
        const newLot = new StockLot({
          lotId,
          entrepotId: stock.entrepotId,
          productId: stock.productId,
          quantity: stock.actualQuantity,
          sourceType: "MIGRATION",
          sourceId: stock._id,
          sourceDetails: {
            receptionDate: stock.createdAt || new Date(),
          },
          enteredAt: stock.createdAt || new Date(),
          qualityStatus: "GOOD",
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        await newLot.save();

        // Update stock's lastRecalculatedAt timestamp
        stock.lastRecalculatedAt = new Date();
        await stock.save();

        console.log(
          `✅ Migrated: Product ${stock.productId} | Quantity: ${stock.actualQuantity} | Lot: ${lotId}`,
        );

        stats.migratedLots++;
      } catch (error: any) {
        stats.errors.push({
          entrepotId: stock.entrepotId?.toString() || "unknown",
          productId: stock.productId?.toString() || "unknown",
          error: error.message,
        });
        console.error(`❌ Error migrating stock: ${error.message}`);
      }
    }

    // Verify migration
    console.log("\n🔍 Verifying migration...\n");

    const verifyLots = await StockLot.find({});
    console.log(`📊 Total lots created: ${verifyLots.length}`);

    const migrationLots = await StockLot.countDocuments({
      sourceType: "MIGRATION",
    });
    console.log(`🏷️  Migration lots: ${migrationLots}`);

    const receptionLots = await StockLot.countDocuments({
      sourceType: "RECEPTION",
    });
    console.log(`📦 Reception lots: ${receptionLots}`);

    const transferLots = await StockLot.countDocuments({
      sourceType: "TRANSFER",
    });
    console.log(`➡️  Transfer lots: ${transferLots}`);

    // Calculate final stats
    stats.duration = Date.now() - startTime;

    // Print results
    console.log("\n" + "=".repeat(60));
    console.log("📋 MIGRATION SUMMARY");
    console.log("=".repeat(60));
    console.log(
      `✅ Total stock records processed:  ${stats.totalStockRecords}`,
    );
    console.log(`✅ Lots created:                   ${stats.migratedLots}`);
    console.log(`⏭️  Records skipped (no qty):       ${stats.skippedRecords}`);
    console.log(`⚠️  Errors encountered:             ${stats.errors.length}`);
    console.log(`⏱️  Duration:                       ${stats.duration}ms`);
    console.log("=".repeat(60));

    // Print errors if any
    if (stats.errors.length > 0) {
      console.log("\n⚠️  ERRORS:\n");
      stats.errors.forEach((err, idx) => {
        console.log(
          `${idx + 1}. Product: ${err.productId}, Warehouse: ${err.entrepotId}`,
        );
        console.log(`   Error: ${err.error}\n`);
      });
    }

    console.log("✨ Migration completed successfully!\n");

    return stats;
  } catch (error: any) {
    console.error("❌ Migration failed:", error);
    throw error;
  } finally {
    await mongoose.disconnect();
  }
}

// Run migration if this file is executed directly
if (require.main === module) {
  migrateToLots()
    .then((stats) => {
      process.exit(stats.errors.length > 0 ? 1 : 0);
    })
    .catch((error) => {
      console.error("Fatal error:", error);
      process.exit(1);
    });
}

export { migrateToLots };
export type { IMigrationStats };

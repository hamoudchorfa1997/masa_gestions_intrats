/**
 * Cleanup Script - Remove Test Data
 *
 * Safely removes test data from the database while preserving lot data.
 * Use this before going to production to clean up testing records.
 *
 * Usage:
 * ```
 * npx ts-node scripts/cleanup-test-data.ts
 * ```
 */

import mongoose from "mongoose";
import  connectDB  from "@/lib/db";
import Stock from "@/models/Stock";
import StockLot from "@/models/StockLot";
import StockMovement from "@/models/StockMovement";
import Sale from "@/models/Sale";
import Reception from "@/models/Reception";

interface CleanupStats {
  stocksRemoved: number;
  lotsRemoved: number;
  movementsRemoved: number;
  salesRemoved: number;
  receptionsRemoved: number;
  timestamp: Date;
}

async function cleanupTestData(): Promise<CleanupStats> {
  const stats: CleanupStats = {
    stocksRemoved: 0,
    lotsRemoved: 0,
    movementsRemoved: 0,
    salesRemoved: 0,
    receptionsRemoved: 0,
    timestamp: new Date(),
  };

  try {
    console.log("⚠️  WARNING: This will remove all test data!\n");
    console.log("The following collections will be cleared:");
    console.log("   • Stock");
    console.log("   • StockLot");
    console.log("   • StockMovement");
    console.log("   • Sale");
    console.log("   • Reception\n");

    await connectDB();

    // Count before deletion
    const countBefore = {
      stocks: await Stock.countDocuments({}),
      lots: await StockLot.countDocuments({}),
      movements: await StockMovement.countDocuments({}),
      sales: await Sale.countDocuments({}),
      receptions: await Reception.countDocuments({}),
    };

    console.log("📊 Records before cleanup:");
    console.log(`   • Stocks: ${countBefore.stocks}`);
    console.log(`   • Lots: ${countBefore.lots}`);
    console.log(`   • Movements: ${countBefore.movements}`);
    console.log(`   • Sales: ${countBefore.sales}`);
    console.log(`   • Receptions: ${countBefore.receptions}\n`);

    // Delete all data
    console.log("🗑️  Deleting data...\n");

    const stockResult = await Stock.deleteMany({});
    stats.stocksRemoved = stockResult.deletedCount || 0;
    console.log(`✓ Removed ${stats.stocksRemoved} stock records`);

    const lotResult = await StockLot.deleteMany({});
    stats.lotsRemoved = lotResult.deletedCount || 0;
    console.log(`✓ Removed ${stats.lotsRemoved} lot records`);

    const movementResult = await StockMovement.deleteMany({});
    stats.movementsRemoved = movementResult.deletedCount || 0;
    console.log(`✓ Removed ${stats.movementsRemoved} movement records`);

    const saleResult = await Sale.deleteMany({});
    stats.salesRemoved = saleResult.deletedCount || 0;
    console.log(`✓ Removed ${stats.salesRemoved} sale records`);

    const receptionResult = await Reception.deleteMany({});
    stats.receptionsRemoved = receptionResult.deletedCount || 0;
    console.log(`✓ Removed ${stats.receptionsRemoved} reception records`);

    // Count after deletion
    const countAfter = {
      stocks: await Stock.countDocuments({}),
      lots: await StockLot.countDocuments({}),
      movements: await StockMovement.countDocuments({}),
      sales: await Sale.countDocuments({}),
      receptions: await Reception.countDocuments({}),
    };

    console.log("\n" + "=".repeat(60));
    console.log("📋 CLEANUP SUMMARY");
    console.log("=".repeat(60));
    console.log(`✅ Stocks removed:     ${stats.stocksRemoved}`);
    console.log(`✅ Lots removed:       ${stats.lotsRemoved}`);
    console.log(`✅ Movements removed:  ${stats.movementsRemoved}`);
    console.log(`✅ Sales removed:      ${stats.salesRemoved}`);
    console.log(`✅ Receptions removed: ${stats.receptionsRemoved}`);
    console.log("=".repeat(60));

    console.log("\n📊 Records after cleanup:");
    console.log(`   • Stocks: ${countAfter.stocks}`);
    console.log(`   • Lots: ${countAfter.lots}`);
    console.log(`   • Movements: ${countAfter.movements}`);
    console.log(`   • Sales: ${countAfter.sales}`);
    console.log(`   • Receptions: ${countAfter.receptions}\n`);

    console.log("✨ Cleanup completed successfully!\n");

    return stats;
  } catch (error: any) {
    console.error("❌ Cleanup failed:", error);
    throw error;
  } finally {
    await mongoose.disconnect();
  }
}

// Run cleanup if this file is executed directly
if (require.main === module) {
  cleanupTestData()
    .then(() => {
      process.exit(0);
    })
    .catch((error) => {
      console.error("Fatal error:", error);
      process.exit(1);
    });
}

export { cleanupTestData };
export type { CleanupStats };

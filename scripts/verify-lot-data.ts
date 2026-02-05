/**
 * Data Verification & Consistency Check Script
 *
 * Verifies that the lot-based tracking system is working correctly.
 * Checks for data inconsistencies and provides a detailed report.
 *
 * Usage:
 * ```
 * npx ts-node scripts/verify-lot-data.ts
 * ```
 */

import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Stock from "@/models/Stock";
import StockLot from "@/models/StockLot";
import StockMovement from "@/models/StockMovement";
import Sale from "@/models/Sale";

interface VerificationReport {
  timestamp: Date;
  totalChecks: number;
  passedChecks: number;
  failedChecks: number;
  warnings: string[];
  errors: string[];
  stats: {
    totalStocks: number;
    totalLots: number;
    totalMovements: number;
    totalSales: number;
    lotsBySource: Record<string, number>;
  };
}

async function verifyLotData(): Promise<VerificationReport> {
  const report: VerificationReport = {
    timestamp: new Date(),
    totalChecks: 0,
    passedChecks: 0,
    failedChecks: 0,
    warnings: [],
    errors: [],
    stats: {
      totalStocks: 0,
      totalLots: 0,
      totalMovements: 0,
      totalSales: 0,
      lotsBySource: {},
    },
  };

  try {
    console.log("🔍 Starting data verification...\n");

    await connectDB();
    console.log("✅ Connected to database\n");

    // ========== STAT 1: Count records ==========
    report.stats.totalStocks = await Stock.countDocuments({});
    report.stats.totalLots = await StockLot.countDocuments({});
    report.stats.totalMovements = await StockMovement.countDocuments({});
    report.stats.totalSales = await Sale.countDocuments({});

    console.log("📊 Record Counts:");
    console.log(`   • Stocks: ${report.stats.totalStocks}`);
    console.log(`   • Lots: ${report.stats.totalLots}`);
    console.log(`   • Movements: ${report.stats.totalMovements}`);
    console.log(`   • Sales: ${report.stats.totalSales}\n`);

    // ========== CHECK 1: Lot sources ==========
    report.totalChecks++;
    console.log("✓ CHECK 1: Lot source types");
    const sources = await StockLot.aggregate([
      {
        $group: { _id: "$sourceType", count: { $sum: 1 } },
      },
    ]);

    for (const source of sources) {
      report.stats.lotsBySource[source._id] = source.count;
    }

    console.log(`   Sources: ${JSON.stringify(report.stats.lotsBySource)}`);
    report.passedChecks++;

    // ========== CHECK 2: Stock-Lot Consistency ==========
    report.totalChecks++;
    console.log("\n✓ CHECK 2: Stock vs Lot quantities");

    const stocks = await Stock.find({});
    let consistencyErrors = 0;

    for (const stock of stocks) {
      // Get total quantity from lots
      const lotsForStock = await StockLot.find({
        entrepotId: stock.entrepotId,
        productId: stock.productId,
      });

      const totalLotQty = lotsForStock.reduce(
        (sum, lot) => sum + (lot.quantity || 0),
        0,
      );

      // Check if they match
      if (totalLotQty !== stock.actualQuantity) {
        consistencyErrors++;
        const msg = `⚠️  MISMATCH: Stock ${stock._id} has ${stock.actualQuantity} but lots have ${totalLotQty}`;
        report.warnings.push(msg);
        console.log(msg);
      }
    }

    if (consistencyErrors === 0) {
      console.log(`   ✅ All stocks match their lots`);
      report.passedChecks++;
    } else {
      report.failedChecks++;
      console.log(`   ❌ Found ${consistencyErrors} mismatches`);
    }

    // ========== CHECK 3: Lot IDs uniqueness ==========
    report.totalChecks++;
    console.log("\n✓ CHECK 3: Lot ID uniqueness");

    const duplicateLotIds = await StockLot.aggregate([
      {
        $group: { _id: "$lotId", count: { $sum: 1 } },
      },
      {
        $match: { count: { $gt: 1 } },
      },
    ]);

    if (duplicateLotIds.length === 0) {
      console.log(`   ✅ All lot IDs are unique`);
      report.passedChecks++;
    } else {
      report.failedChecks++;
      duplicateLotIds.forEach((dup) => {
        const msg = `❌ DUPLICATE: Lot ID ${dup._id} appears ${dup.count} times`;
        report.errors.push(msg);
        console.log(msg);
      });
    }

    // ========== CHECK 4: Lot source references ==========
    report.totalChecks++;
    console.log("\n✓ CHECK 4: Lot source references");

    const lotsWithoutSource = await StockLot.countDocuments({
      sourceId: { $exists: false },
    });

    if (lotsWithoutSource === 0) {
      console.log(`   ✅ All lots have source references`);
      report.passedChecks++;
    } else {
      report.failedChecks++;
      const msg = `❌ ${lotsWithoutSource} lots missing source references`;
      report.errors.push(msg);
      console.log(msg);
    }

    // ========== CHECK 5: Quality status ==========
    report.totalChecks++;
    console.log("\n✓ CHECK 5: Quality status values");

    const invalidQuality = await StockLot.countDocuments({
      qualityStatus: { $nin: ["GOOD", "DAMAGED", "PARTIAL", ""] },
    });

    if (invalidQuality === 0) {
      console.log(`   ✅ All quality statuses are valid`);
      report.passedChecks++;
    } else {
      report.failedChecks++;
      const msg = `⚠️  ${invalidQuality} lots have invalid quality status`;
      report.warnings.push(msg);
      console.log(msg);
    }

    // ========== CHECK 6: Movement allocations ==========
    report.totalChecks++;
    console.log("\n✓ CHECK 6: Stock movement lot allocations");

    const movementsWithAllocations = await StockMovement.countDocuments({
      "products.allocatedFromLots": { $exists: true, $not: { $size: 0 } },
    });

    console.log(
      `   ✅ ${movementsWithAllocations} movements have lot allocations`,
    );
    report.passedChecks++;

    // ========== CHECK 7: Sale allocations ==========
    report.totalChecks++;
    console.log("\n✓ CHECK 7: Sale lot allocations");

    const salesWithAllocations = await Sale.countDocuments({
      "soldProducts.allocatedFromLots": { $exists: true, $not: { $size: 0 } },
    });

    console.log(`   ✅ ${salesWithAllocations} sales have lot allocations`);
    report.passedChecks++;

    // ========== CHECK 8: Reception created lots ==========
    report.totalChecks++;
    console.log("\n✓ CHECK 8: Reception created lots");

    const receptionsWithLots = await StockLot.countDocuments({
      sourceType: "RECEPTION",
    });

    console.log(`   ✅ ${receptionsWithLots} reception lots found`);
    report.passedChecks++;

    // ========== Print Summary ==========
    console.log("\n" + "=".repeat(60));
    console.log("📋 VERIFICATION SUMMARY");
    console.log("=".repeat(60));
    console.log(`Checks performed:  ${report.totalChecks}`);
    console.log(`✅ Passed:         ${report.passedChecks}`);
    console.log(`⚠️  Warnings:       ${report.warnings.length}`);
    console.log(`❌ Errors:         ${report.errors.length}`);
    console.log("=".repeat(60));

    // ========== Print warnings if any ==========
    if (report.warnings.length > 0) {
      console.log("\n⚠️  WARNINGS:\n");
      report.warnings.forEach((warning, idx) => {
        console.log(`${idx + 1}. ${warning}`);
      });
    }

    // ========== Print errors if any ==========
    if (report.errors.length > 0) {
      console.log("\n❌ ERRORS:\n");
      report.errors.forEach((error, idx) => {
        console.log(`${idx + 1}. ${error}`);
      });
    }

    if (report.failedChecks === 0) {
      console.log("\n✨ All verifications passed!\n");
    } else {
      console.log(
        `\n⚠️  ${report.failedChecks} check(s) failed. Review above.\n`,
      );
    }

    return report;
  } catch (error: any) {
    console.error("❌ Verification failed:", error);
    report.errors.push(error.message);
    throw error;
  } finally {
    await mongoose.disconnect();
  }
}

// Run verification if this file is executed directly
if (require.main === module) {
  verifyLotData()
    .then((report) => {
      process.exit(report.failedChecks > 0 ? 1 : 0);
    })
    .catch((error) => {
      console.error("Fatal error:", error);
      process.exit(1);
    });
}

export { verifyLotData };
export type { VerificationReport };

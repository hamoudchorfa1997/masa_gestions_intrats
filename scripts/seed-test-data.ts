/**
 * Seed Test Data Script
 * Populates the database with realistic test data for development
 *
 * Usage:
 * ```
 * npx tsx scripts/seed-test-data.ts
 * ```
 */

import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Entrepot from "@/models/Entrepot";
import Product from "@/models/Product";
import Stock from "@/models/Stock";
import StockLot from "@/models/StockLot";
import Reception from "@/models/Reception";
import { generateLotId } from "@/lib/lot-utils";

interface SeedStats {
  entrepots: number;
  products: number;
  stocks: number;
  lots: number;
  receptions: number;
  timestamp: Date;
}

async function seedTestData(): Promise<SeedStats> {
  const stats: SeedStats = {
    entrepots: 0,
    products: 0,
    stocks: 0,
    lots: 0,
    receptions: 0,
    timestamp: new Date(),
  };

  try {
    console.log("🌱 Starting test data seeding...\n");

    await connectDB();
    console.log("✅ Connected to database\n");

    // Clear existing data
    console.log("🗑️  Clearing existing data...");
    await Entrepot.deleteMany({});
    await Product.deleteMany({});
    await Stock.deleteMany({});
    await StockLot.deleteMany({});
    await Reception.deleteMany({});
    console.log("✓ Data cleared\n");

    // Create Entrepots
    console.log("📍 Creating entrepots...");
    const entrepots = await Entrepot.insertMany([
      {
        name: "Entrepôt Principal - Dakar",
        location: "Dakar, Senegal",
        capacity: 10000,
        createdAt: new Date("2024-01-01"),
      },
      {
        name: "Entrepôt Secondaire - Saint-Louis",
        location: "Saint-Louis, Senegal",
        capacity: 5000,
        createdAt: new Date("2024-01-01"),
      },
    ]);
    stats.entrepots = entrepots.length;
    console.log(`✓ Created ${stats.entrepots} entrepots\n`);

    // Create Products
    console.log("🏷️  Creating products...");
    const products = await Product.insertMany([
      {
        name: "Riz",
        unit: "kg",
        capacityHa: 2500,
        createdAt: new Date("2024-01-01"),
      },
      {
        name: "Maïs",
        unit: "kg",
        capacityHa: 2000,
        createdAt: new Date("2024-01-01"),
      },
      {
        name: "Huile de Palme",
        unit: "littre",
        capacityHa: 1500,
        createdAt: new Date("2024-01-01"),
      },
      {
        name: "Farine de Blé",
        unit: "kg",
        capacityHa: 1800,
        createdAt: new Date("2024-01-01"),
      },
      {
        name: "Sucre",
        unit: "kg",
        capacityHa: 1200,
        createdAt: new Date("2024-01-01"),
      },
    ]);
    stats.products = products.length;
    console.log(`✓ Created ${stats.products} products\n`);

    // Create Receptions
    console.log("📦 Creating receptions...");
    const receptions = await Reception.insertMany([
      {
        receptionNumber: "RCP-2026-001",
        supplier: mongoose.Types.ObjectId.createFromHexString(
          "507f1f77bcf86cd799439011",
        ),
        entrepotId: entrepots[0]._id,
        status: "COMPLETE",
        items: [
          {
            productId: products[0]._id,
            quantityExpected: 500,
            quantityReceived: 500,
            unitPrice: 12000,
          },
          {
            productId: products[1]._id,
            quantityExpected: 300,
            quantityReceived: 300,
            unitPrice: 10000,
          },
        ],
        receivedAt: new Date("2026-01-15"),
        createdAt: new Date("2026-01-15"),
      },
      {
        receptionNumber: "RCP-2026-002",
        supplier: mongoose.Types.ObjectId.createFromHexString(
          "507f1f77bcf86cd799439012",
        ),
        entrepotId: entrepots[1]._id,
        status: "COMPLETE",
        items: [
          {
            productId: products[2]._id,
            quantityExpected: 200,
            quantityReceived: 200,
            unitPrice: 7000,
          },
          {
            productId: products[3]._id,
            quantityExpected: 150,
            quantityReceived: 150,
            unitPrice: 8000,
          },
        ],
        receivedAt: new Date("2026-01-20"),
        createdAt: new Date("2026-01-20"),
      },
    ]);
    stats.receptions = receptions.length;
    console.log(`✓ Created ${stats.receptions} receptions\n`);

    // Create Stocks and Lots
    console.log("📊 Creating stocks and lots...");
    const stocksAndLots = [
      // Entrepot 1 - Dakar
      {
        entrepotId: entrepots[0]._id,
        productId: products[0]._id,
        quantity: 500,
        receptionId: receptions[0]._id,
      },
      {
        entrepotId: entrepots[0]._id,
        productId: products[1]._id,
        quantity: 300,
        receptionId: receptions[0]._id,
      },
      // Entrepot 2 - Saint-Louis
      {
        entrepotId: entrepots[1]._id,
        productId: products[2]._id,
        quantity: 200,
        receptionId: receptions[1]._id,
      },
      {
        entrepotId: entrepots[1]._id,
        productId: products[3]._id,
        quantity: 150,
        receptionId: receptions[1]._id,
      },
      // Additional stock for diversity
      {
        entrepotId: entrepots[0]._id,
        productId: products[4]._id,
        quantity: 800,
        receptionId: null,
      },
      {
        entrepotId: entrepots[1]._id,
        productId: products[0]._id,
        quantity: 250,
        receptionId: null,
      },
    ];

    for (const stockData of stocksAndLots) {
      // Create Stock
      const stock = await Stock.create({
        entrepotId: stockData.entrepotId,
        productId: stockData.productId,
        theoreticalQuantity: stockData.quantity,
        actualQuantity: stockData.quantity,
        lastRecalculatedAt: new Date(),
        createdAt: new Date("2026-01-01"),
      });
      stats.stocks++;

      // Create Stock Lot
      const lotId = generateLotId();
      await StockLot.create({
        lotId,
        entrepotId: stockData.entrepotId,
        productId: stockData.productId,
        quantity: stockData.quantity,
        sourceType: stockData.receptionId ? "RECEPTION" : "MIGRATION",
        sourceId: stockData.receptionId || stock._id,
        sourceDetails: stockData.receptionId
          ? {
              receptionDate: new Date("2026-01-15"),
            }
          : {
              receptionDate: new Date("2026-01-01"),
            },
        enteredAt: new Date("2026-01-01"),
        qualityStatus: "GOOD",
      });
      stats.lots++;

      console.log(
        `  ✓ Stock & Lot created for Product ${stockData.productId} | Qty: ${stockData.quantity}`,
      );
    }

    console.log(`\n✓ Created ${stats.stocks} stocks and ${stats.lots} lots\n`);

    // Summary
    console.log("=".repeat(60));
    console.log("📋 SEEDING SUMMARY");
    console.log("=".repeat(60));
    console.log(`✅ Entrepots created:  ${stats.entrepots}`);
    console.log(`✅ Products created:   ${stats.products}`);
    console.log(`✅ Receptions created: ${stats.receptions}`);
    console.log(`✅ Stocks created:     ${stats.stocks}`);
    console.log(`✅ Lots created:       ${stats.lots}`);
    console.log("=".repeat(60));
    console.log("\n✨ Test data seeded successfully!\n");

    return stats;
  } catch (error: any) {
    console.error("❌ Seeding failed:", error);
    throw error;
  } finally {
    await mongoose.disconnect();
  }
}

// Run seeding if this file is executed directly
if (require.main === module) {
  seedTestData()
    .then(() => {
      process.exit(0);
    })
    .catch((error) => {
      console.error("Fatal error:", error);
      process.exit(1);
    });
}

export { seedTestData };
export type { SeedStats };

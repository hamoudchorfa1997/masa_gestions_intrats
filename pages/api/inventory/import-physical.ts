// import type { NextApiRequest, NextApiResponse } from "next";
// import dbConnect from "@/lib/db";
// import Inventory from "@/models/Inventory";

// export default async function handler(
//   req: NextApiRequest,
//   res: NextApiResponse,
// ) {
//   if (req.method !== "POST") {
//     return res.status(405).json({ message: "Method not allowed" });
//   }

//   await dbConnect();

//   try {
//     const { inventoryDate, items } = req.body;

//     if (!items || !Array.isArray(items) || items.length === 0) {
//       return res.status(400).json({ message: "Invalid inventory data" });
//     }

//     const updated: any[] = [];

//     for (const item of items) {
//       const { productId, entrepotId, actualQuantity } = item;

//       if (!productId || !entrepotId || actualQuantity === undefined) {
//         continue; // Skip invalid items
//       }

//       // Find existing inventory
//       const existingInventory = await Inventory.findOne({
//         productId,
//         entrepotId,
//       });

//       if (!existingInventory) {
//         // Create new inventory if doesn't exist
//         const newInventory = await Inventory.create({
//           productId,
//           entrepotId,
//           theoreticalQuantity: 0,
//           actualQuantity,
//           discrepancy: actualQuantity,
//           status: actualQuantity > 0 ? "EXCESS" : "OK",
//           lastInventoryAt: inventoryDate || new Date(),
//           recalculatedAt: new Date(),
//         });
//         updated.push(newInventory);
//         continue;
//       }

//       // Calculate discrepancy
//       const discrepancy =
//         actualQuantity - existingInventory.theoreticalQuantity;
//       let status: "OK" | "EXCESS" | "SHORTAGE" = "OK";

//       if (discrepancy > 0) {
//         status = "EXCESS";
//       } else if (discrepancy < 0) {
//         status = "SHORTAGE";
//       }

//       // Update existing inventory
//       const updatedInventory = await Inventory.findOneAndUpdate(
//         { productId, entrepotId },
//         {
//           actualQuantity,
//           discrepancy,
//           status,
//           lastInventoryAt: inventoryDate || new Date(),
//         },
//         { new: true },
//       )
//         .populate("productId", "name unit")
//         .populate("entrepotId", "name location");

//       updated.push(updatedInventory);
//     }

//     return res.status(200).json({
//       message: "Physical inventory imported successfully",
//       imported: updated.length,
//       updated,
//     });
//   } catch (error: any) {
//     console.error("Error importing physical inventory:", error);
//     return res.status(500).json({ message: error.message });
//   }
// }

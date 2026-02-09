// import type { NextApiRequest, NextApiResponse } from "next";
// import dbConnect from "@/lib/db";
// import Inventory from "@/models/Inventory";
// import StockLot from "@/models/StockLot";

// export default async function handler(
//   req: NextApiRequest,
//   res: NextApiResponse,
// ) {
//   if (req.method !== "POST") {
//     return res.status(405).json({ message: "Method not allowed" });
//   }

//   await dbConnect();

//   try {
//     const { entrepotId } = req.body;

//     // Build filter for stock lots
//     const lotFilter: any = { quantity: { $gt: 0 } };
//     if (entrepotId) {
//       lotFilter.entrepotId = entrepotId;
//     }

//     // Get all stock lots grouped by warehouse and product
//     const lots = await StockLot.find(lotFilter);

//     // Group by entrepotId and productId
//     const grouped = lots.reduce((acc: any, lot: any) => {
//       const key = `${lot.entrepotId}_${lot.productId}`;
//       if (!acc[key]) {
//         acc[key] = {
//           entrepotId: lot.entrepotId,
//           productId: lot.productId,
//           totalQuantity: 0,
//         };
//       }
//       acc[key].totalQuantity += lot.quantity;
//       return acc;
//     }, {});

//     // Update or create inventory records
//     let updated = 0;
//     for (const key in grouped) {
//       const { entrepotId, productId, totalQuantity } = grouped[key];

//       const existingInventory = await Inventory.findOne({
//         entrepotId,
//         productId,
//       });

//       await Inventory.findOneAndUpdate(
//         { entrepotId, productId },
//         {
//           theoreticalQuantity: totalQuantity,
//           recalculatedAt: new Date(),
//           lastMovementAt: new Date(),
//           // Keep actualQuantity if it exists
//           ...(existingInventory?.actualQuantity !== undefined && {
//             discrepancy: existingInventory.actualQuantity - totalQuantity,
//             status:
//               existingInventory.actualQuantity === totalQuantity
//                 ? "OK"
//                 : existingInventory.actualQuantity > totalQuantity
//                   ? "EXCESS"
//                   : "SHORTAGE",
//           }),
//         },
//         { upsert: true, new: true },
//       );

//       updated++;
//     }

//     return res.status(200).json({
//       message: "Inventory recalculated successfully",
//       updated,
//     });
//   } catch (error: any) {
//     console.error("Error recalculating inventory:", error);
//     return res.status(500).json({ message: error.message });
//   }
// }

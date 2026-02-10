// import type { NextApiRequest, NextApiResponse } from "next";
// import dbConnect from "@/lib/db";
// import Inventory from "@/models/Inventory";
// import Product from "@/models/Product";
// import Entrepot from "@/models/Entrepot";

// export default async function handler(
//   req: NextApiRequest,
//   res: NextApiResponse,
// ) {
//   if (req.method !== "GET") {
//     return res.status(405).json({ message: "Method not allowed" });
//   }

//   await dbConnect();

//   try {
//     const { entrepotId } = req.query;

//     // Build filter
//     const filter: any = {};
//     if (entrepotId) {
//       filter.entrepotId = entrepotId;
//     }

//     // Get all inventories
//     const inventories = await Inventory.find(filter)
//       .populate("productId", "name unit")
//       .populate("entrepotId", "name location");

//     // Calculate global synthesis
//     const synthesis = inventories.map((inv: any) => ({
//       entrepotId: inv.entrepotId._id,
//       entrepotName: inv.entrepotId.name,
//       productId: inv.productId._id,
//       productName: inv.productId.name,
//       productUnit: inv.productId.unit,
//       theoreticalQuantity: inv.theoreticalQuantity,
//       physicalQuantity: inv.actualQuantity || 0,
//       discrepancy: inv.discrepancy || 0,
//       discrepancyPercentage:
//         inv.theoreticalQuantity > 0
//           ? ((inv.discrepancy || 0) / inv.theoreticalQuantity) * 100
//           : 0,
//       status: inv.status,
//       lastInventoryAt: inv.lastInventoryAt,
//       lastRecalculatedAt: inv.recalculatedAt,
//     }));

//     // Calculate statistics
//     const totalProducts = inventories.length;
//     const totalDiscrepancies = inventories.reduce(
//       (sum: number, inv: any) => sum + Math.abs(inv.discrepancy || 0),
//       0,
//     );
//     const totalExcess = inventories
//       .filter((inv: any) => inv.status === "EXCESS")
//       .reduce((sum: number, inv: any) => sum + (inv.discrepancy || 0), 0);
//     const totalShortage = inventories
//       .filter((inv: any) => inv.status === "SHORTAGE")
//       .reduce(
//         (sum: number, inv: any) => sum + Math.abs(inv.discrepancy || 0),
//         0,
//       );
//     const totalOK = inventories.filter(
//       (inv: any) => inv.status === "OK",
//     ).length;

//     const inventoriesByStatus = {
//       OK: inventories.filter((inv: any) => inv.status === "OK").length,
//       EXCESS: inventories.filter((inv: any) => inv.status === "EXCESS").length,
//       SHORTAGE: inventories.filter((inv: any) => inv.status === "SHORTAGE")
//         .length,
//     };

//     return res.status(200).json({
//       totalProducts,
//       totalDiscrepancies,
//       totalExcess,
//       totalShortage,
//       totalOK,
//       inventoriesByStatus,
//       synthesis,
//     });
//   } catch (error: any) {
//     console.error("Error fetching synthesis:", error);
//     return res.status(500).json({ message: error.message });
//   }
// }

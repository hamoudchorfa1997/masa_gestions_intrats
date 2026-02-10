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

//     // Generate CSV content
//     const csvRows = [
//       [
//         "Warehouse",
//         "Product",
//         "Unit",
//         "Theoretical Quantity",
//         "Physical Quantity",
//         "Discrepancy",
//         "Discrepancy %",
//         "Status",
//         "Last Inventory Date",
//       ].join(","),
//     ];

//     inventories.forEach((inv: any) => {
//       const discrepancyPercentage =
//         inv.theoreticalQuantity > 0
//           ? ((inv.discrepancy || 0) / inv.theoreticalQuantity) * 100
//           : 0;

//       csvRows.push(
//         [
//           inv.entrepotId?.name || "-",
//           inv.productId?.name || "-",
//           inv.productId?.unit || "-",
//           inv.theoreticalQuantity?.toFixed(2) || "0.00",
//           inv.actualQuantity?.toFixed(2) || "-",
//           (inv.discrepancy || 0).toFixed(2),
//           discrepancyPercentage.toFixed(2),
//           inv.status || "-",
//           inv.lastInventoryAt
//             ? new Date(inv.lastInventoryAt).toLocaleDateString()
//             : "-",
//         ].join(","),
//       );
//     });

//     const csv = csvRows.join("\n");

//     // Set headers for file download
//     res.setHeader("Content-Type", "text/csv");
//     res.setHeader(
//       "Content-Disposition",
//       `attachment; filename=inventory-synthesis-${Date.now()}.csv`,
//     );

//     return res.status(200).send(csv);
//   } catch (error: any) {
//     console.error("Error exporting synthesis:", error);
//     return res.status(500).json({ message: error.message });
//   }
// }

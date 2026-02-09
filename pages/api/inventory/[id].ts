// import type { NextApiRequest, NextApiResponse } from "next";
// import dbConnect from "@/lib/db";
// import Inventory from "@/models/Inventory";

// export default async function handler(
//   req: NextApiRequest,
//   res: NextApiResponse,
// ) {
//   const { id } = req.query;

//   await dbConnect();

//   switch (req.method) {
//     case "GET":
//       return getInventoryById(id as string, res);
//     case "PATCH":
//       return updatePhysicalInventory(id as string, req, res);
//     case "DELETE":
//       return deleteInventory(id as string, res);
//     default:
//       return res.status(405).json({ message: "Method not allowed" });
//   }
// }

// async function getInventoryById(id: string, res: NextApiResponse) {
//   try {
//     const inventory = await Inventory.findById(id)
//       .populate("productId", "name unit")
//       .populate("entrepotId", "name location");

//     if (!inventory) {
//       return res.status(404).json({ message: "Inventory not found" });
//     }

//     return res.status(200).json(inventory);
//   } catch (error: any) {
//     console.error("Error fetching inventory:", error);
//     return res.status(500).json({ message: error.message });
//   }
// }

// async function updatePhysicalInventory(
//   id: string,
//   req: NextApiRequest,
//   res: NextApiResponse,
// ) {
//   try {
//     const { actualQuantity } = req.body;

//     if (actualQuantity === undefined) {
//       return res.status(400).json({ message: "actualQuantity is required" });
//     }

//     const inventory = await Inventory.findById(id);

//     if (!inventory) {
//       return res.status(404).json({ message: "Inventory not found" });
//     }

//     // Calculate discrepancy
//     const discrepancy = actualQuantity - inventory.theoreticalQuantity;
//     let status: "OK" | "EXCESS" | "SHORTAGE" = "OK";

//     if (discrepancy > 0) {
//       status = "EXCESS";
//     } else if (discrepancy < 0) {
//       status = "SHORTAGE";
//     }

//     // Update inventory
//     const updatedInventory = await Inventory.findByIdAndUpdate(
//       id,
//       {
//         actualQuantity,
//         discrepancy,
//         status,
//         lastInventoryAt: new Date(),
//       },
//       { new: true },
//     )
//       .populate("productId", "name unit")
//       .populate("entrepotId", "name location");

//     return res.status(200).json(updatedInventory);
//   } catch (error: any) {
//     console.error("Error updating physical inventory:", error);
//     return res.status(500).json({ message: error.message });
//   }
// }

// async function deleteInventory(id: string, res: NextApiResponse) {
//   try {
//     const inventory = await Inventory.findByIdAndDelete(id);

//     if (!inventory) {
//       return res.status(404).json({ message: "Inventory not found" });
//     }

//     return res.status(200).json({ message: "Inventory deleted successfully" });
//   } catch (error: any) {
//     console.error("Error deleting inventory:", error);
//     return res.status(500).json({ message: error.message });
//   }
// }

// import type { NextApiRequest, NextApiResponse } from "next";
// import dbConnect from "@/lib/db";
// import StockLot from "@/models/StockLot";

// export default async function handler(
//   req: NextApiRequest,
//   res: NextApiResponse,
// ) {
//   if (req.method !== "GET") {
//     return res.status(405).json({ message: "Method not allowed" });
//   }

//   await dbConnect();

//   try {
//     const { entrepotId, productId } = req.query;

//     if (!entrepotId || !productId) {
//       return res.status(400).json({
//         message: "entrepotId and productId are required",
//       });
//     }

//     // Get all lots for this product in this warehouse
//     // Sort by enteredAt (FIFO - First In, First Out)
//     const lots = await StockLot.find({
//       entrepotId,
//       productId,
//       quantity: { $gt: 0 }, // Only lots with available quantity
//     })
//       .sort({ enteredAt: 1 }) // Oldest first (FIFO)
//       .select(
//         "lotId quantity enteredAt expirationDate sourceType qualityStatus",
//       );

//     return res.status(200).json({
//       lots: lots.map((lot) => ({
//         lotId: lot.lotId,
//         quantity: lot.quantity,
//         enteredAt: lot.enteredAt,
//         expirationDate: lot.expirationDate,
//         sourceType: lot.sourceType,
//         qualityStatus: lot.qualityStatus,
//       })),
//     });
//   } catch (error: any) {
//     console.error("Error fetching FIFO lots:", error);
//     return res.status(500).json({ message: error.message });
//   }
// }

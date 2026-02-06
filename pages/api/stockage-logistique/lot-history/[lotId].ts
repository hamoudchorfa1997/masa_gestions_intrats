import type { NextApiRequest, NextApiResponse } from "next";
import connectDB from "@/lib/db";
import StockLot from "@/models/StockLot";
import StockOperation from "@/models/StockOperation";
import StockMovement from "@/models/StockMovement";
import Entrepot from "@/models/Entrepot";
import Reception from "@/models/Reception";
import { fetchLotLineage, LotLineageNode } from "@/lib/lot-lineage";

/**
 * GET /api/stockage-logistique/lot-history/[lotId]
 * Fetch complete history/traceability of a lot
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    await connectDB();

    const { lotId } = req.query;

    if (!lotId || typeof lotId !== "string") {
      return res.status(400).json({
        message: "Missing or invalid lotId",
      });
    }

    // Find the lot
    const lot = await StockLot.findOne({ lotId })
      .populate("entrepotId", "name location")
      .populate("productId", "name unit")
      .lean();

    if (!lot) {
      return res.status(404).json({
        message: "Lot not found",
      });
    }

    // Get all operations for this lot
    const operations = await StockOperation.find({ lotId })
      .populate("createdBy", "name email")
      .sort({ createdAt: 1 })
      .lean();

    // Get all movements involving this lot
    const movements = await StockMovement.find({
      "products.allocatedFromLots.lotId": lotId,
    })
      .populate("entrepotDepartId", "name location")
      .populate("entrepotDestinationId", "name location")
      .populate("movedBy", "name email")
      .sort({ movedAt: 1 })
      .lean();

    // Build timeline
    const timeline: any[] = [];

    // Calculate original quantity by working backwards from current quantity + all removals
    let originalQuantity = lot.quantity;

    // Add back quantities from outgoing transfers
    movements.forEach((movement) => {
      const movedProduct = movement.products.find((p: any) =>
        p.allocatedFromLots.some((l: any) => l.lotId === lotId),
      );

      if (movedProduct) {
        const allocatedLot = movedProduct.allocatedFromLots.find(
          (l: any) => l.lotId === lotId,
        );
        originalQuantity += allocatedLot.quantityFromLot;
      }
    });

    // Add back quantities from operations that removed stock
    operations.forEach((operation) => {
      if (
        operation.operationType === "RETURN" ||
        operation.operationType === "DAMAGE" ||
        operation.operationType === "LOSS" ||
        operation.operationType === "DISPOSAL"
      ) {
        originalQuantity += operation.affectedQuantity;
      } else if (
        operation.operationType === "ADJUSTMENT" &&
        operation.details?.adjustmentType === "REMOVAL"
      ) {
        originalQuantity += operation.affectedQuantity;
      }
    });

    // Add creation event with source warehouse for different operation types
    const creationEvent: any = {
      event: "CREATED",
      type: "LOT_CREATION",
      sourceType: lot.sourceType,
      timestamp: lot.enteredAt,
      quantity: originalQuantity, // Original quantity when lot was created
      quantityType: undefined, // Will be set based on sourceType
      details: {
        entrepotId: lot.entrepotId._id || lot.entrepotId,
        entrepot: lot.entrepotId,
      },
    };

    // Handle different source types
    if (lot.sourceType === "TRANSFER" && lot.sourceDetails?.fromEntrepotId) {
      const sourceWarehouse = await Entrepot.findById(
        lot.sourceDetails.fromEntrepotId,
      )
        .select("name location")
        .lean();

      if (sourceWarehouse) {
        creationEvent.from = sourceWarehouse;
        creationEvent.to = lot.entrepotId;
        creationEvent.event = "MOVED";
        creationEvent.type = "TRANSFER";
        creationEvent.quantityType = "transferred";
      }
    } else if (lot.sourceType === "RECEPTION") {
      creationEvent.event = "RECEIVED";
      creationEvent.type = "RECEPTION";
      creationEvent.reason = "Réception de lot";
      creationEvent.quantityType = "transferred";

      // Try to get reception details if available
      if (lot.sourceDetails?.receptionDate) {
        creationEvent.receptionDate = lot.sourceDetails.receptionDate;
      }
      if (lot.sourceDetails?.letterOfCreditId) {
        creationEvent.details.letterOfCreditId =
          lot.sourceDetails.letterOfCreditId;
      }
    } else if (lot.sourceType === "MIGRATION") {
      creationEvent.event = "MIGRATED";
      creationEvent.type = "MIGRATION";
      creationEvent.reason = "Migration de lot";
      creationEvent.quantityType = "transferred";

      if (lot.sourceDetails?.fromEntrepotId) {
        const sourceWarehouse = await Entrepot.findById(
          lot.sourceDetails.fromEntrepotId,
        )
          .select("name location")
          .lean();

        if (sourceWarehouse) {
          creationEvent.from = sourceWarehouse;
          creationEvent.to = lot.entrepotId;
        }
      }
    } else if (lot.sourceType === "RETURN") {
      creationEvent.event = "RETURNED";
      creationEvent.type = "RETURN";
      creationEvent.reason = "Retour de lot";
      creationEvent.quantityType = "transferred";

      if (lot.sourceDetails?.fromEntrepotId) {
        const sourceWarehouse = await Entrepot.findById(
          lot.sourceDetails.fromEntrepotId,
        )
          .select("name location")
          .lean();

        if (sourceWarehouse) {
          creationEvent.from = sourceWarehouse;
          creationEvent.to = lot.entrepotId;
        }
      }
    }

    timeline.push(creationEvent);

    // Add all movements (for subsequent transfers)
    movements.forEach((movement) => {
      const movedProduct = movement.products.find((p: any) =>
        p.allocatedFromLots.some((l: any) => l.lotId === lotId),
      );

      if (movedProduct) {
        const allocatedLot = movedProduct.allocatedFromLots.find(
          (l: any) => l.lotId === lotId,
        );

        timeline.push({
          event: "MOVED",
          type: "TRANSFER",
          timestamp: movement.movedAt,
          from: movement.entrepotDepartId,
          to: movement.entrepotDestinationId,
          quantity: allocatedLot.quantityFromLot,
          quantityType: "transferred",
          movedBy: movement.movedBy,
        });
      }
    });

    // Add all operations with customized quantity display
    operations.forEach((operation) => {
      const operationEvent: any = {
        event: "MODIFIED",
        type: operation.operationType,
        timestamp: operation.createdAt,
        reason: operation.reason,
        details: operation.details,
        createdBy: operation.createdBy,
      };

      // Customize quantity display based on operation type
      switch (operation.operationType) {
        case "RETURN":
          operationEvent.quantity = {
            previous: operation.previousQuantity,
            returned: operation.affectedQuantity,
            new: operation.newQuantity,
          };
          operationEvent.quantityType = "return";
          break;

        case "DAMAGE":
          operationEvent.quantity = {
            previous: operation.previousQuantity,
            damaged: operation.affectedQuantity,
            new: operation.newQuantity,
          };
          operationEvent.quantityType = "damage";
          break;

        case "LOSS":
          operationEvent.quantity = {
            previous: operation.previousQuantity,
            lost: operation.affectedQuantity,
            new: operation.newQuantity,
          };
          operationEvent.quantityType = "loss";
          break;

        case "DISPOSAL":
          operationEvent.quantity = {
            previous: operation.previousQuantity,
            disposed: operation.affectedQuantity,
            new: operation.newQuantity,
          };
          operationEvent.quantityType = "disposal";
          break;

        case "ADJUSTMENT":
          operationEvent.quantity = {
            previous: operation.previousQuantity,
            adjusted: operation.affectedQuantity,
            new: operation.newQuantity,
          };
          operationEvent.adjustmentType = operation.details?.adjustmentType;
          operationEvent.quantityType = "adjustment";
          break;

        default:
          operationEvent.quantity = {
            previous: operation.previousQuantity,
            affected: operation.affectedQuantity,
            new: operation.newQuantity,
          };
          operationEvent.quantityType = "generic";
      }

      timeline.push(operationEvent);
    });

    // Sort timeline by timestamp
    timeline.sort(
      (a, b) =>
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
    );

    // Fetch lot lineage (parent lots)
    const lineage = await fetchLotLineage(lotId as string);

    return res.status(200).json({
      success: true,
      lot: {
        _id: lot._id,
        lotId: lot.lotId,
        product: lot.productId,
        entrepot: lot.entrepotId,
        currentQuantity: lot.quantity,
        qualityStatus: lot.qualityStatus,
        expirationDate: lot.expirationDate,
        sourceType: lot.sourceType,
      },
      timeline,
      lineage, // Include full lineage tree
      summary: {
        totalEvents: timeline.length,
        created: lot.enteredAt,
        lastModified:
          timeline.length > 0 ? timeline[timeline.length - 1].timestamp : null,
        currentStatus: lot.quantity > 0 ? "ACTIVE" : "EXHAUSTED",
      },
    });
  } catch (error: any) {
    console.error("Error fetching lot history:", error);
    return res.status(500).json({
      message: error.message || "Internal server error",
    });
  }
}

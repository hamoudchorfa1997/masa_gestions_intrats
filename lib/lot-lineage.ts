import StockLot from "@/models/StockLot";

/**
 * Represents a lot in the lineage tree
 */
export interface LotLineageNode {
  lotId: string;
  quantity: number;
  entrepot?: {
    _id: string;
    name: string;
    location: string;
  };
  product?: {
    _id: string;
    name: string;
    unit: string;
  };
  sourceType: string;
  enteredAt: Date;
  parents?: LotLineageNode[]; // Parent lots (if created from transfer)
  depth: number; // Depth in lineage tree
}

/**
 * Recursively fetch the complete lineage/parentage of a lot
 * Returns a tree structure showing all ancestor lots
 */
export async function fetchLotLineage(
  lotId: string,
  maxDepth: number = 10,
  depth: number = 0,
): Promise<LotLineageNode | null> {
  // Prevent infinite recursion
  if (depth > maxDepth) {
    return null;
  }

  try {
    const lot = await StockLot.findOne({ lotId })
      .populate("entrepotId", "name location")
      .populate("productId", "name unit")
      .lean();

    if (!lot) {
      return null;
    }

    const node: LotLineageNode = {
      lotId: lot.lotId,
      quantity: lot.quantity,
      entrepot: lot.entrepotId as any,
      product: lot.productId as any,
      sourceType: lot.sourceType,
      enteredAt: lot.enteredAt,
      depth,
      parents: [],
    };

    // If this lot was created from a transfer, fetch parent lots
    if (
      lot.sourceType === "TRANSFER" &&
      lot.sourceDetails?.fromLotIds &&
      lot.sourceDetails.fromLotIds.length > 0
    ) {
      const parentLotIds = lot.sourceDetails.fromLotIds;

      // Fetch all parent lots recursively
      for (const parentLotId of parentLotIds) {
        const parentNode = await fetchLotLineage(
          parentLotId,
          maxDepth,
          depth + 1,
        );

        if (parentNode) {
          node.parents!.push(parentNode);
        }
      }
    }

    return node;
  } catch (error) {
    console.error(`Error fetching lot lineage for ${lotId}:`, error);
    return null;
  }
}

/**
 * Get a flat list of all ancestor lots (used for simple display)
 */
export async function getAllAncestorLots(
  lotId: string,
  maxDepth: number = 10,
  depth: number = 0,
  visited: Set<string> = new Set(),
): Promise<LotLineageNode[]> {
  // Prevent infinite recursion and cycles
  if (depth > maxDepth || visited.has(lotId)) {
    return [];
  }

  visited.add(lotId);
  const ancestors: LotLineageNode[] = [];

  try {
    const lot = await StockLot.findOne({ lotId })
      .populate("entrepotId", "name location")
      .populate("productId", "name unit")
      .lean();

    if (!lot) {
      return ancestors;
    }

    // If this lot was created from a transfer, fetch parent lots
    if (
      lot.sourceType === "TRANSFER" &&
      lot.sourceDetails?.fromLotIds &&
      lot.sourceDetails.fromLotIds.length > 0
    ) {
      const parentLotIds = lot.sourceDetails.fromLotIds;

      // Recursively get ancestors of parent lots
      for (const parentLotId of parentLotIds) {
        const parentNode = await fetchLotLineage(
          parentLotId,
          maxDepth,
          depth + 1,
        );

        if (parentNode) {
          ancestors.push(parentNode);

          // Get ancestors of the parent
          const grandparents = await getAllAncestorLots(
            parentLotId,
            maxDepth,
            depth + 1,
            visited,
          );
          ancestors.push(...grandparents);
        }
      }
    }

    return ancestors;
  } catch (error) {
    console.error(`Error fetching ancestor lots for ${lotId}:`, error);
    return ancestors;
  }
}

/**
 * Format lineage for display - shows the path from current lot to origins
 */
export function formatLineageForDisplay(
  lineageNode: LotLineageNode | null,
): string {
  if (!lineageNode) {
    return "Origine inconnue";
  }

  if (!lineageNode.parents || lineageNode.parents.length === 0) {
    return `${lineageNode.lotId} (${lineageNode.sourceType})`;
  }

  if (lineageNode.parents.length === 1) {
    const parent = lineageNode.parents[0];
    return `${lineageNode.lotId} ← ${formatLineageForDisplay(parent)}`;
  }

  // Multiple parents
  const parentStrs = lineageNode.parents.map((p) => formatLineageForDisplay(p));
  return `${lineageNode.lotId} ← [${parentStrs.join(" + ")}]`;
}

import apiClient from "../client";
import { PaginatedResponse, PaginationParams } from "@/types/api";
import { IInventory } from "@/models/Inventory";
import { INVENTAIRE_STATUS } from "@/constants/status";
interface InventoryParams extends PaginationParams {
  entrepotId?: string;
  productId?: string;
  status?: keyof typeof INVENTAIRE_STATUS;
  campaignId?: string;
  inventoryAt?: string;
}

interface PhysicalInventoryItem {
  productId: string;
  entrepotId: string;
  actualQuantity: number;
}

interface InventorySynthesis {
  entrepotId: string;
  entrepotName: string;
  productId: string;
  productName: string;
  theoreticalQuantity: number;
  physicalQuantity: number;
  ecart: number;
  ecartPercentage: number;
  status: keyof typeof INVENTAIRE_STATUS;
  inventoryAt?: Date;
}

interface GlobalSynthesis {
  totalProducts: number;
  totalDiscrepancies: number;
  totalExcess: number;
  totalShortage: number;
  totalOK: number;
  inventoriesByStatus: {
    OK: number;
    EXCESS: number;
    SHORTAGE: number;
  };
  synthesis: InventorySynthesis[];
}

export const inventoryService = {
  // Get all inventories with pagination and filters
  getAll: async (params?: InventoryParams) => {
    const { data } = await apiClient.get<PaginatedResponse<IInventory>>(
      "/inventory",
      { params },
    );
    return data;
  },

  // Get single inventory by ID
  getById: async (id: string) => {
    const { data } = await apiClient.get<IInventory>(`/inventory/${id}`);
    return data;
  },

  // Recalculate theoretical inventory based on stock lots (FIFO)
  //   recalculateTheoretical: async (entrepotId?: string) => {
  //     const { data } = await apiClient.post<{ message: string; updated: number }>(
  //       "/inventory/recalculate",
  //       { entrepotId },
  //     );
  //     return data;
  //   },

  // Update physical inventory manually
  //   updatePhysicalInventory: async (id: string, actualQuantity: number) => {
  //     const { data } = await apiClient.patch<IInventory>(
  //       `/inventory/${id}/physical`,
  //       { actualQuantity },
  //     );
  //     return data;
  //   },

  // Batch update physical inventory
  batchCreatePhysical: async (
    items: Array<{
      productId: string;
      entrepotId: string;
      actualQuantity: number;
      comment?: string;
    }>,
    inventoryDate?: Date,
  ) => {
    const { data } = await apiClient.post<{
      message: string;
      created: number;
      results: IInventory[];
    }>("/inventory", { items, inventoryDate });
    return data;
  },

  // Get inventory synthesis (comparison between theoretical and physical)
  getSynthesis: async (entrepotId?: string) => {
    const { data } = await apiClient.get<GlobalSynthesis>(
      "/inventory/synthesis",
      {
        params: { entrepotId },
      },
    );
    return data;
  },

  // Get FIFO lot details for a specific product in a warehouse
  getFIFOLots: async (entrepotId: string, productId: string) => {
    const { data } = await apiClient.get<{
      lots: Array<{
        lotId: string;
        quantity: number;
        enteredAt: Date;
        expirationDate?: Date;
        sourceType: string;
      }>;
    }>(`/inventory/fifo-lots`, {
      params: { entrepotId, productId },
    });
    return data;
  },

  // Export inventory synthesis to CSV
  exportSynthesis: async (entrepotId?: string) => {
    const { data } = await apiClient.get<Blob>("/inventory/export", {
      params: { entrepotId },
      responseType: "blob",
    });
    return data;
  },

  // Delete inventory record (admin only)
  delete: async (id: string) => {
    const { data } = await apiClient.delete<{ message: string }>(
      `/inventory/${id}`,
    );
    return data;
  },
};

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { inventoryService } from "../services/inventory";
import { IInventory } from "@/models/Inventory";

interface InventoryParams {
  page?: number;
  limit?: number;
  search?: string;
  entrepotId?: string;
  productId?: string;
  status?: string;
  campaignId?: string;
  inventoryAt?: string;
}

interface PhysicalInventoryItem {
  productId: string;
  entrepotId: string;
  actualQuantity: number;
}

// Query keys
export const inventoryKeys = {
  all: ["inventory"] as const,
  lists: () => [...inventoryKeys.all, "list"] as const,
  list: (params?: InventoryParams) =>
    [...inventoryKeys.lists(), params] as const,
  details: () => [...inventoryKeys.all, "detail"] as const,
  detail: (id: string) => [...inventoryKeys.details(), id] as const,
  synthesis: () => [...inventoryKeys.all, "synthesis"] as const,
  synthesisFiltered: (entrepotId?: string) =>
    [...inventoryKeys.synthesis(), { entrepotId }] as const,
  fifoLots: (entrepotId: string, productId: string) =>
    [...inventoryKeys.all, "fifo-lots", { entrepotId, productId }] as const,
};

// Get all inventories with pagination
export const useInventories = (params?: InventoryParams) => {
  return useQuery({
    queryKey: inventoryKeys.list(params),
    queryFn: () => inventoryService.getAll(params as any),
    placeholderData: (previousData) => previousData,
  });
};

// Get single inventory
export const useInventory = (id: string) => {
  return useQuery({
    queryKey: inventoryKeys.detail(id),
    queryFn: () => inventoryService.getById(id),
    enabled: !!id,
  });
};

// Get inventory synthesis (comparison)
export const useInventorySynthesis = (entrepotId?: string) => {
  return useQuery({
    queryKey: inventoryKeys.synthesisFiltered(entrepotId),
    queryFn: () => inventoryService.getSynthesis(entrepotId),
  });
};

// Get FIFO lots for a product
export const useFIFOLots = (entrepotId: string, productId: string) => {
  return useQuery({
    queryKey: inventoryKeys.fifoLots(entrepotId, productId),
    queryFn: () => inventoryService.getFIFOLots(entrepotId, productId),
    enabled: !!entrepotId && !!productId,
  });
};

// Recalculate theoretical inventory
// export const useRecalculateInventory = () => {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: (entrepotId?: string) =>
//       inventoryService.recalculateTheoretical(entrepotId),
//     onSuccess: () => {
//       queryClient.invalidateQueries({
//         queryKey: inventoryKeys.lists(),
//       });
//       queryClient.invalidateQueries({
//         queryKey: inventoryKeys.synthesis(),
//       });
//     },
//   });
// };

// Update physical inventory
// export const useUpdatePhysicalInventory = () => {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: ({
//       id,
//       actualQuantity,
//     }: {
//       id: string;
//       actualQuantity: number;
//     }) => inventoryService.updatePhysicalInventory(id, actualQuantity),
//     onSuccess: (_, variables) => {
//       queryClient.invalidateQueries({
//         queryKey: inventoryKeys.lists(),
//       });
//       queryClient.invalidateQueries({
//         queryKey: inventoryKeys.detail(variables.id),
//       });
//       queryClient.invalidateQueries({
//         queryKey: inventoryKeys.synthesis(),
//       });
//     },
//   });
// };

// Batch update physical inventory
export const useBatchCreatePhysical = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      items,
      inventoryDate,
    }: {
      items: Array<{
        productId: string;
        entrepotId: string;
        actualQuantity: number;
        comment?: string;
      }>;
      inventoryDate?: Date;
    }) => inventoryService.batchCreatePhysical(items, inventoryDate),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: inventoryKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: inventoryKeys.synthesis(),
      });
    },
  });
};

// Export synthesis
export const useExportSynthesis = () => {
  return useMutation({
    mutationFn: (entrepotId?: string) =>
      inventoryService.exportSynthesis(entrepotId),
  });
};

// Delete inventory
export const useDeleteInventory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => inventoryService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: inventoryKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: inventoryKeys.synthesis(),
      });
    },
  });
};

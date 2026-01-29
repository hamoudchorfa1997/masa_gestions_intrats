import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PaginationParams } from "@/types/api";
import { IReception } from "@/models";
import { receptionsService } from "../services/reception";

// Type for reception with populated references
export type IReceptionDetail = IReception & {
  campaign?: {
    _id: string;
    name: string;
  };
  letterOfCredit?: {
    bankName: string;
    openedAt: Date;
  };
  consultation?: {
    _id: string;
  };
  besoin?: {
    _id: string;
  };
  receivedProducts: Array<
    IReception["receivedProducts"][number] & {
      product?: {
        _id: string;
        name: string;
        unit: string;
        capacityHa?: number;
      };
    }
  >;
};

// Query keys
export const receptionKeys = {
  all: ["receptions"] as const,
  lists: () => [...receptionKeys.all, "list"] as const,
  list: (params?: PaginationParams) =>
    [...receptionKeys.lists(), params] as const,
  details: () => [...receptionKeys.all, "detail"] as const,
  detail: (id: string) => [...receptionKeys.details(), id] as const,
};

// Get all receptions
export const useReceptions = (params?: PaginationParams) => {
  return useQuery({
    queryKey: receptionKeys.list(params),
    queryFn: () => receptionsService.getAll(params),
    placeholderData: (previousData) => previousData, // Keep previous data while fetching new data
  });
};

// Get single reception
// Add campaign and letterOfCredit to IReception for detailed view

export const useReception = (id: string) => {
  return useQuery<IReceptionDetail>({
    queryKey: receptionKeys.detail(id),
    queryFn: () => receptionsService.getById(id),
    enabled: !!id,
  });
};

// Create approvisionnement
export const useCreateReception = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reception: Partial<IReception & any>) =>
      receptionsService.create(reception),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: receptionKeys.lists(),
      });
    },
  });
};

// Update approvisionnement
export const useUpdateReception = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<IReception> }) =>
      receptionsService.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: receptionKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: receptionKeys.detail(variables.id),
      });
    },
  });
};

// Delete approvisionnement
export const useDeleteReception = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => receptionsService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: receptionKeys.lists(),
      });
    },
  });
};

// Add product to reception
export const useAddProductToReception = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      receptionId,
      productId,
      quantity,
      qualityStatus,
    }: {
      receptionId: string;
      productId: string;
      quantity: number;
      qualityStatus?: string;
    }) =>
      receptionsService.addProduct(receptionId, {
        productId,
        quantity,
        qualityStatus,
      }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: receptionKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: receptionKeys.detail(variables.receptionId),
      });
    },
  });
};

// Remove product from reception
export const useRemoveProductFromReception = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      receptionId,
      productId,
    }: {
      receptionId: string;
      productId: string;
    }) => receptionsService.removeProduct(receptionId, productId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: receptionKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: receptionKeys.detail(variables.receptionId),
      });
    },
  });
};

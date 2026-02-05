import { useQuery } from "@tanstack/react-query";
import apiClient from "../client";

export interface IStockLot {
  _id: string;
  lotId: string;
  entrepotId: string;
  productId: string;
  quantity: number;
  sourceType: "RECEPTION" | "TRANSFER" | "RETURN" | "MIGRATION";
  expirationDate?: Date;
  enteredAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export const useStockLots = (entrepotId: string, productId: string) => {
  return useQuery({
    queryKey: ["stockLots", entrepotId, productId],
    queryFn: async () => {
      const { data } = await apiClient.get<IStockLot[]>(
        `/stockage-logistique/all-lots`,
        {
          params: {
            entrepotId,
            productId,
          },
        },
      );
      return data;
    },
    enabled: !!entrepotId && !!productId,
  });
};

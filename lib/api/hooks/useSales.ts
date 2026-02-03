import { useQuery } from "@tanstack/react-query";
import apiClient from "../client";

export const useSales = (campaignId?: string) => {
  return useQuery({
    queryKey: ["sales", campaignId],
    queryFn: async () => {
      const params = campaignId ? `?campaignId=${campaignId}` : "";
      const response = await apiClient.get(`/sales${params}`);
      return response.data;
    },
    enabled: !!campaignId,
  });
};

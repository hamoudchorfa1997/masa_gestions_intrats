import apiClient from "../client";

export const commercialisationService = {
  getCurrent: async () => {
    const { data } = await apiClient.get("commercialisation");
    return data;
  },
};

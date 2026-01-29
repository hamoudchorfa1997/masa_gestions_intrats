import apiClient from "../client";
import { IInstitution } from "@/models/Institution";

export const institutionService = {
  getAll: async () => {
    const { data } = await apiClient.get<IInstitution[]>("/institutions");
    return data;
  },
};

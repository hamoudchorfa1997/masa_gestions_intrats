import apiClient from "../client";
import { IRole } from "@/models/Role";

export const roleService = {
  getAll: async () => {
    const { data } = await apiClient.get<IRole[]>("/roles");
    return data;
  },
};

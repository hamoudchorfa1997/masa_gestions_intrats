import apiClient from "../client";
import { PaginatedResponse, PaginationParams } from "@/types/api";
import { IWorkflow } from "@/models/Workflow";

interface WorkflowParams extends PaginationParams {
  status?: string;
  entityType?: string;
}

export const workflowService = {
  getAll: async (params?: WorkflowParams) => {
    const { data } = await apiClient.get<PaginatedResponse<IWorkflow>>(
      "/workflow",
      { params },
    );
    return data;
  },

  getById: async (id: string) => {
    const { data } = await apiClient.get<IWorkflow>(`/workflow/${id}`);
    return data;
  },
};

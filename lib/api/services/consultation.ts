import apiClient from "../client";
import { PaginatedResponse, PaginationParams } from "@/types/api";
import { IConsultation } from "@/models/Consultation";

interface ConsultationParams extends PaginationParams {
  status?: string;
  besoinsId?: string;
}

export interface CreateConsultationData {
  besoinsId: string;
  launchDateAt: string;
  submissionOpeningDateAt: string;
  actualOpeningTimeAt: string;
  invitedFournisseurs: string[];
}

export interface ProductAttribution {
  productId: string;
  fournisseurId: string;
}

export const consultationService = {
  getAll: async (params?: ConsultationParams) => {
    const { data } = await apiClient.get<PaginatedResponse<IConsultation>>(
      "/consultations",
      { params },
    );
    return data;
  },

  getById: async (id: string) => {
    const { data } = await apiClient.get<IConsultation>(`/consultations/${id}`);
    return data;
  },

  create: async (consultation: CreateConsultationData) => {
    const { data } = await apiClient.post<IConsultation>(
      "/consultations",
      consultation,
    );
    return data;
  },

  update: async (id: string, consultation: Partial<IConsultation>) => {
    const { data } = await apiClient.put<IConsultation>(
      `/consultations/${id}`,
      consultation,
    );
    return data;
  },

  delete: async (id: string) => {
    const { data } = await apiClient.delete<{ message: string }>(
      `/consultations/${id}`,
    );
    return data;
  },

  attribuer: async (id: string, attributions: ProductAttribution[]) => {
    const { data } = await apiClient.post<{
      message: string;
      data: IConsultation;
    }>(`/consultations/${id}/attribuer`, { attributions });
    return data;
  },
};

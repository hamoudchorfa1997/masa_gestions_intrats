import apiClient from "../client";
import { IConvention } from "@/models/Convention";

export interface CreateConventionData {
  reference: string;
  consultationId: string;
  fournisseurId: string;
  montantTotal: number;
  incoterms?: string;
  notes?: string;
  createdBy?: string;
}

export interface UpdateConventionData {
  documentChecklist?: {
    conventionSignee?: boolean;
    marcheSignee?: boolean;
    facture?: boolean;
    justificatifFinancement?: boolean;
  };
  documentFiles?: {
    conventionSignee?: string;
    marcheSignee?: string;
    facture?: string;
    justificatifFinancement?: string;
  };
  notes?: string;
  incoterms?: string;
  montantTotal?: number;
}

export const conventionService = {
  getAll: async (consultationId?: string) => {
    const params = consultationId ? { consultationId } : {};
    const { data } = await apiClient.get<{ data: IConvention[] }>(
      "/conventions",
      { params },
    );
    return data;
  },

  getById: async (id: string) => {
    const { data } = await apiClient.get<{ data: IConvention }>(
      `/conventions/${id}`,
    );
    return data;
  },

  getByConsultationId: async (consultationId: string) => {
    const { data } = await apiClient.get<{ data: IConvention[] }>(
      "/conventions",
      { params: { consultationId } },
    );
    return data;
  },

  create: async (convention: CreateConventionData) => {
    const { data } = await apiClient.post<{
      message: string;
      data: IConvention;
    }>("/conventions", convention);
    return data;
  },

  update: async (id: string, convention: UpdateConventionData) => {
    const { data } = await apiClient.put<{
      message: string;
      data: IConvention;
    }>(`/conventions/${id}`, convention);
    return data;
  },

  delete: async (id: string) => {
    const { data } = await apiClient.delete<{ message: string }>(
      `/conventions/${id}`,
    );
    return data;
  },
};

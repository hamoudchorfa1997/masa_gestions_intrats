import { useQuery } from "@tanstack/react-query";
import { workflowService } from "../services/workflow";
import { PaginationParams } from "@/types/api";
import { WORKFLOW_STATUS } from "@/constants/status";

interface WorkflowParams extends PaginationParams {
  status?: string;
  entityType?: string;
}

// Query keys
export const workflowKeys = {
  all: ["workflows"] as const,
  lists: () => [...workflowKeys.all, "list"] as const,
  list: (params?: WorkflowParams) => [...workflowKeys.lists(), params] as const,
  details: () => [...workflowKeys.all, "detail"] as const,
  detail: (id: string) => [...workflowKeys.details(), id] as const,
};

// Get all workflows
export const useWorkflows = (params?: WorkflowParams) => {
  return useQuery({
    queryKey: workflowKeys.list(params),
    queryFn: () => workflowService.getAll(params),
    placeholderData: (previousData) => previousData,
  });
};

// Get single workflow
export const useWorkflow = (id: string) => {
  return useQuery({
    queryKey: workflowKeys.detail(id),
    queryFn: () => workflowService.getById(id),
    enabled: !!id,
  });
};

// ============ Workflow Step-Specific Hooks ============

// Besoins ready for expression/approval (status: BESOIN_SENT_TO_CAAM)
export const useBesoinsForExpression = (
  params?: Omit<WorkflowParams, "status">,
) => {
  return useQuery({
    queryKey: workflowKeys.list({
      ...params,
      status: WORKFLOW_STATUS.BESOIN_SENT_TO_CAAM,
    }),
    queryFn: () =>
      workflowService.getAll({
        ...params,
        status: WORKFLOW_STATUS.BESOIN_SENT_TO_CAAM,
      }),
    placeholderData: (previousData) => previousData,
  });
};

// Consultations ready for convention creation (status: OFFERS_SELECTED)
export const useConsultationsReadyForConvention = (
  params?: Omit<WorkflowParams, "status">,
) => {
  return useQuery({
    queryKey: workflowKeys.list({
      ...params,
      status: WORKFLOW_STATUS.OFFERS_SELECTED,
    }),
    queryFn: () =>
      workflowService.getAll({
        ...params,
        status: WORKFLOW_STATUS.OFFERS_SELECTED,
      }),
    placeholderData: (previousData) => previousData,
  });
};

// Conventions ready for letter of credit creation (status: SENT_TO_CDD)
export const useConventionsReadyForLetterOfCredit = (
  params?: Omit<WorkflowParams, "status">,
) => {
  return useQuery({
    queryKey: workflowKeys.list({
      ...params,
      status: WORKFLOW_STATUS.SENT_TO_CDD,
    }),
    queryFn: () =>
      workflowService.getAll({
        ...params,
        status: WORKFLOW_STATUS.SENT_TO_CDD,
      }),
    placeholderData: (previousData) => previousData,
  });
};

// Letters of credit ready for reception (status: READY_FOR_RECEPTION)
export const useLettersReadyForReception = (
  params?: Omit<WorkflowParams, "status">,
) => {
  return useQuery({
    queryKey: workflowKeys.list({
      ...params,
      status: WORKFLOW_STATUS.READY_FOR_RECEPTION,
    }),
    queryFn: () =>
      workflowService.getAll({
        ...params,
        status: WORKFLOW_STATUS.READY_FOR_RECEPTION,
      }),
    placeholderData: (previousData) => previousData,
  });
};

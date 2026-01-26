import { useQuery } from "@tanstack/react-query";
import { institutionService } from "../services/institutions";

export const institutionKeys = {
  all: ["institutions"] as const,
  lists: () => [...institutionKeys.all, "list"] as const,
};

export const useInstitutions = () => {
  return useQuery({
    queryKey: institutionKeys.lists(),
    queryFn: () => institutionService.getAll(),
  });
};

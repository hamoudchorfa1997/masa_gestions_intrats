import { useQuery } from "@tanstack/react-query";
import { roleService } from "../services/roles";

export const roleKeys = {
  all: ["roles"] as const,
  lists: () => [...roleKeys.all, "list"] as const,
};

export const useRoles = () => {
  return useQuery({
    queryKey: roleKeys.lists(),
    queryFn: () => roleService.getAll(),
  });
};

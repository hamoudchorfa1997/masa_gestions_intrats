import { useQuery } from "@tanstack/react-query";
import { commercialisationService } from "../services/commercialisation";

export const useCommercialisation = () => {
  return useQuery({
    queryKey: ["commercialisation"],
    queryFn: () => commercialisationService.getCurrent(),
  });
};

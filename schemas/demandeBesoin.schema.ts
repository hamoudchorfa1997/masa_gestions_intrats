import { z } from "zod";

export const demandeBesoinSchema = z.object({
  campagne: z.string().min(1, "validation.required"),
  dateLimite: z.string().min(1, "validation.required"),
  produits: z.array(z.string()).min(1, "validation.min_one"),
});

import { Product } from "./product";
import { BesoinStatus } from "@/constants/status";
export type Besoin = {
  id: string;
  products: {
    product: Product;
    quantity: number;
  }[];
  deliveryDeadlineAt: string;
  justification: string;
  workflowId?: string;
  status: BesoinStatus;
  createdBy: string;
  createdAt: string;
};

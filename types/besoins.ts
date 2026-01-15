import { Campaign } from "./campaign";
import { Product } from "./product";

export type Besoin = {
  _id: string;
  campaignId: Campaign;
  products: {
    productId: Product;
    quantity: number;
  };
  deliveryDeadlineAt: string;
  justification: string;
  status: "DRAFT" | "SENT" | "APPROVED";
  createdBy: string;
  createdAt: string;
};

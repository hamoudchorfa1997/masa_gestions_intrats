import { Campaign } from "./campaign";
import { Product } from "./product";
import { BESOIN_STATUS } from "@/constants/status";
export type Besoin = {
  _id: string;
  campaignId: Campaign;
  products: {
    productId: Product;
    quantity: number;
  };
  deliveryDeadlineAt: string;
  justification: string;
  status: (typeof BESOIN_STATUS)[keyof typeof BESOIN_STATUS];
  createdBy: string;
  createdAt: string;
};

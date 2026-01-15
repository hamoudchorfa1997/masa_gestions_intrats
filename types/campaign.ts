export type Campaign = {
  _id: string;
  name: string;
  startDateAt: string;
  endDateAt: string;
  status: "OPEN" | "CLOSED";
  settings: {
    productId: string;
    unitPrice: number;
    subsidyRate: number;
    dosePerHa: number;
  }[];
};

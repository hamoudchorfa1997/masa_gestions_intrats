import apiClient from "../client";

export interface IAvailableLot {
  _id: string;
  lotId: string;
  productId: string;
  entrepotId: string;
  quantity: number;
  enteredAt: string;
  qualityStatus: string;
  expirationDate?: string;
  sourceType: "RECEPTION" | "TRANSFER" | "RETURN";
}

export interface ILotTraceability {
  lot: {
    _id: string;
    lotId: string;
    quantity: number;
    sourceType: string;
    qualityStatus: string;
    enteredAt: string;
  };
  source: {
    sourceType: string;
    sourceDetails: {
      letterOfCreditId?: string;
      receptionDate?: string;
      fromEntrepotId?: string;
    };
  };
  sales: any[];
  summary: {
    totalQuantityCreated: number;
    totalQuantitySold: number;
    currentRemaining: number;
  };
}

interface ICreatedLot {
  lotId: string;
  productId: string;
  quantity: number;
  createdAt?: string;
}

export const lotsService = {
  /**
   * Fetch available lots for a product in a specific warehouse
   */
  getAvailableLots: async (productId: string, entrepotId: string) => {
    const { data } = await apiClient.get<IAvailableLot[]>(
      "/stockage-logistique/lots",
      {
        params: { productId, entrepotId },
      },
    );
    return data || [];
  },

  /**
   * Fetch all lots in all warehouses
   */
  getAllLots: async () => {
    const { data } = await apiClient.get<IAvailableLot[]>(
      "/stockage-logistique/all-lots",
    );
    return data || [];
  },

  /**
   * Fetch lot traceability (origin + sales)
   */
  getLotTraceability: async (lotId: string) => {
    const { data } = await apiClient.get<ILotTraceability>(
      "/sales/traceability",
      {
        params: { action: "traceability", lotId },
      },
    );
    return data;
  },

  /**
   * Fetch all lots for a product in a warehouse (lineage)
   */
  getProductLineage: async (productId: string, entrepotId?: string) => {
    const { data } = await apiClient.get("/sales/traceability", {
      params: {
        action: "product-lineage",
        productId,
        ...(entrepotId && { entrepotId }),
      },
    });
    return data;
  },

  /**
   * Fetch created lots from a reception
   */
  getReceptionLots: async (receptionId: string) => {
    const { data } = await apiClient.get<ICreatedLot[]>(
      `/approvisionnement/receptions/${receptionId}/lots`,
    );
    return data || [];
  },

  /**
   * Fetch all sales from a specific lot
   */
  getLotSales: async (lotId: string) => {
    const { data } = await apiClient.get("/sales/traceability", {
      params: { action: "lot-sales", lotId },
    });
    return data;
  },
};

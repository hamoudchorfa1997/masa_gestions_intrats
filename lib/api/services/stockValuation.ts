import apiClient from "../client";

export interface ILotValuation {
  lotId: string;
  productId: string;
  productName: string;
  quantity: number;
  unitCost: number; // In MRU after conversion
  originalUnitPrice?: number;
  currency?: string;
  exchangeRate?: number;
  lotValue: number; // quantity × unitCost
  enteredAt: Date;
  sourceType: string;
}

export interface IProductValuation {
  productId: string;
  productName: string;
  productUnit: string;
  totalQuantity: number;
  totalValue: number; // Total FIFO value in MRU
  lots: ILotValuation[];
}

export interface IWarehouseValuation {
  entrepotId: string;
  entrepotName: string;
  totalProducts: number;
  totalQuantity: number;
  totalValue: number; // Total warehouse value in MRU
  products: IProductValuation[];
}

export interface IStockValuationResponse {
  warehouses: IWarehouseValuation[];
  grandTotal: {
    totalWarehouses: number;
    totalProducts: number;
    totalQuantity: number;
    totalValue: number;
  };
}

const stockValuationService = {
  // Get valuation for all warehouses
  getGlobalValuation: async (): Promise<IStockValuationResponse> => {
    const response = await apiClient.get("/stock-valuation");
    return response.data;
  },

  // Get valuation for a specific warehouse
  getWarehouseValuation: async (
    entrepotId: string,
  ): Promise<IWarehouseValuation> => {
    const response = await apiClient.get(
      `/stock-valuation/warehouse/${entrepotId}`,
    );
    return response.data;
  },

  // Get valuation for a specific product in a warehouse
  getProductValuation: async (
    entrepotId: string,
    productId: string,
  ): Promise<IProductValuation> => {
    const response = await apiClient.get(
      `/stock-valuation/product/${entrepotId}/${productId}`,
    );
    return response.data;
  },

  // Export valuation report to CSV/Excel
  exportValuation: async (entrepotId?: string): Promise<Blob> => {
    const url = entrepotId
      ? `/stock-valuation/export?entrepotId=${entrepotId}`
      : `/stock-valuation/export`;
    const response = await apiClient.get(url, { responseType: "blob" });
    return response.data;
  },
};

export default stockValuationService;

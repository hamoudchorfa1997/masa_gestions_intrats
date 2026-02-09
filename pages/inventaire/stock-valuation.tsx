import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { withAppLayout } from "@/components/layout/withAppLayout";
import {
  useGlobalStockValuation,
  useWarehouseStockValuation,
} from "@/lib/api/hooks/useStockValuation";
import { useEntrepots } from "@/lib/api/hooks/useEntrepots";
import { Download, Eye, DollarSign, Package, Warehouse } from "lucide-react";
import { format } from "date-fns";

function StockValuation() {
  const { t } = useTranslation();
  const [selectedEntrepot, setSelectedEntrepot] = useState<string>("");
  const [expandedProducts, setExpandedProducts] = useState<Set<string>>(
    new Set(),
  );

  const { data: entrepots } = useEntrepots({ page: 1, limit: 100 });
  const { data: globalValuation, isLoading: isLoadingGlobal } =
    useGlobalStockValuation();
  console.log("Global Valuation:", globalValuation);
  const { data: warehouseValuation, isLoading: isLoadingWarehouse } =
    useWarehouseStockValuation(selectedEntrepot || undefined);
  console.log("Warehouse Valuation:", warehouseValuation);
  const currentData = selectedEntrepot ? warehouseValuation : globalValuation;
  const isLoading = selectedEntrepot ? isLoadingWarehouse : isLoadingGlobal;
  console.log("Current Data:", currentData);

  const handleExport = () => {
    const url = selectedEntrepot
      ? `/api/stock-valuation/export?entrepotId=${selectedEntrepot}`
      : `/api/stock-valuation/export`;
    window.open(url, "_blank");
  };

  const toggleProductExpansion = (productId: string) => {
    setExpandedProducts((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(productId)) {
        newSet.delete(productId);
      } else {
        newSet.add(productId);
      }
      return newSet;
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("fr-FR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };
  console.log(
    "Rendering StockValuation component with selectedEntrepot:",
    selectedEntrepot,
  );
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">{t("stockValuation.title")}</h1>
          <p className="text-sm text-gray-600 mt-1">
            {t("stockValuation.fifo_method_desc")}
          </p>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2 bg-[#013E01] text-white rounded hover:bg-[#025301]"
        >
          <Download size={18} />
          {t("stockValuation.export_valuation")}
        </button>
      </div>

      {/* Filter */}
      <div className="bg-white p-4 rounded-lg shadow">
        <label className="block text-sm font-medium mb-2">
          {t("stockValuation.select_warehouse")}
        </label>
        <select
          value={selectedEntrepot}
          onChange={(e) => setSelectedEntrepot(e.target.value)}
          className="w-full sm:w-64 px-3 py-2 border rounded"
        >
          <option value="">{t("stockValuation.all_warehouses")}</option>
          {entrepots?.data.map((entrepot: any) => (
            <option key={entrepot._id} value={entrepot._id}>
              {entrepot.name}
            </option>
          ))}
        </select>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">{t("stockValuation.loading")}</p>
        </div>
      )}

      {/* Summary Cards */}
      {!isLoading && currentData && (
        <>
          {/* Grand Total Cards */}
          {!selectedEntrepot && globalValuation && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div
                style={{ backgroundColor: "#013E001A" }}
                className="p-6 rounded-lg shadow"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm" style={{ color: "#013E01" }}>
                      {t("stockValuation.total_warehouses")}
                    </p>
                    <p
                      className="text-3xl font-bold mt-1"
                      style={{ color: "#013E01" }}
                    >
                      {globalValuation.grandTotal.totalWarehouses}
                    </p>
                  </div>
                  <Warehouse
                    size={32}
                    style={{ color: "#013E01", opacity: 0.6 }}
                  />
                </div>
              </div>

              <div
                style={{ backgroundColor: "#013E001A" }}
                className="p-6 rounded-lg shadow"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm" style={{ color: "#013E01" }}>
                      {t("stockValuation.total_products")}
                    </p>
                    <p
                      className="text-3xl font-bold mt-1"
                      style={{ color: "#013E01" }}
                    >
                      {globalValuation.grandTotal.totalProducts}
                    </p>
                  </div>
                  <Package
                    size={32}
                    style={{ color: "#013E01", opacity: 0.6 }}
                  />
                </div>
              </div>

              <div
                style={{ backgroundColor: "#013E001A" }}
                className="p-6 rounded-lg shadow"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm" style={{ color: "#013E01" }}>
                      {t("stockValuation.total_quantity")}
                    </p>
                    <p
                      className="text-3xl font-bold mt-1"
                      style={{ color: "#013E01" }}
                    >
                      {formatCurrency(globalValuation.grandTotal.totalQuantity)}
                    </p>
                  </div>
                  <Package
                    size={32}
                    style={{ color: "#013E01", opacity: 0.6 }}
                  />
                </div>
              </div>

              <div
                style={{ backgroundColor: "#013E001A" }}
                className="p-6 rounded-lg shadow"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm" style={{ color: "#013E01" }}>
                      {t("stockValuation.total_value")}
                    </p>
                    <p
                      className="text-3xl font-bold mt-1"
                      style={{ color: "#013E01" }}
                    >
                      {formatCurrency(globalValuation.grandTotal.totalValue)}{" "}
                      MRU
                    </p>
                  </div>
                  <DollarSign
                    size={32}
                    style={{ color: "#013E01", opacity: 0.6 }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Warehouse Valuations */}
          <div className="space-y-6">
            {(selectedEntrepot
              ? [warehouseValuation]
              : globalValuation?.warehouses || []
            ).map((warehouse: any) => (
              <div
                key={warehouse.entrepotId}
                className="bg-white rounded-lg shadow-lg overflow-hidden"
              >
                {/* Warehouse Header */}
                <div style={{ backgroundColor: "#013E001A" }} className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2
                        className="text-xl font-bold"
                        style={{ color: "#013E01" }}
                      >
                        {warehouse.entrepotName}
                      </h2>
                      <p
                        className="text-sm mt-1"
                        style={{ color: "#013E01", opacity: 0.8 }}
                      >
                        {warehouse.totalProducts}{" "}
                        {t("stockValuation.total_products")} •{" "}
                        {formatCurrency(warehouse.totalQuantity)}{" "}
                        {t("stockValuation.unit")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p
                        className="text-sm"
                        style={{ color: "#013E01", opacity: 0.8 }}
                      >
                        {t("stockValuation.total_value")}
                      </p>
                      <p
                        className="text-2xl font-bold"
                        style={{ color: "#013E01" }}
                      >
                        {formatCurrency(warehouse.totalValue)} MRU
                      </p>
                    </div>
                  </div>
                </div>

                {/* Products */}
                <div className="divide-y">
                  {warehouse.products.map((product: any) => (
                    <div key={product.productId} className="p-4">
                      {/* Product Header */}
                      <div
                        className="flex items-center justify-between cursor-pointer hover:bg-gray-50 p-2 rounded"
                        onClick={() =>
                          toggleProductExpansion(product.productId)
                        }
                      >
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">
                            {product.productName}
                          </h3>
                          <div className="flex gap-4 mt-1 text-sm text-gray-600">
                            <span>
                              {t("stockValuation.quantity")}:{" "}
                              {formatCurrency(product.totalQuantity)}{" "}
                              {product.productUnit}
                            </span>
                            <span>
                              {product.lots.length} {t("stockValuation.lot_id")}
                              (s)
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p
                            className="text-lg font-bold"
                            style={{ color: "#013E01" }}
                          >
                            {formatCurrency(product.totalValue)} MRU
                          </p>
                          <button
                            className="text-sm hover:underline flex items-center gap-1"
                            style={{ color: "#013E01" }}
                          >
                            <Eye size={14} />
                            {expandedProducts.has(product.productId)
                              ? "Masquer"
                              : t("stockValuation.view_details")}
                          </button>
                        </div>
                      </div>

                      {/* Lots Table (Expanded) */}
                      {expandedProducts.has(product.productId) && (
                        <div className="mt-4 overflow-x-auto">
                          <table className="min-w-full divide-y divide-gray-200">
                            <thead style={{ backgroundColor: "#013E001A" }}>
                              <tr>
                                <th
                                  className="px-3 py-2 text-left text-xs font-medium uppercase"
                                  style={{ color: "#013E01" }}
                                >
                                  {t("stockValuation.lot_id")}
                                </th>
                                <th
                                  className="px-3 py-2 text-left text-xs font-medium uppercase"
                                  style={{ color: "#013E01" }}
                                >
                                  {t("stockValuation.quantity")}
                                </th>
                                <th
                                  className="px-3 py-2 text-left text-xs font-medium uppercase"
                                  style={{ color: "#013E01" }}
                                >
                                  {t("stockValuation.unit_cost")}
                                </th>
                                <th
                                  className="px-3 py-2 text-left text-xs font-medium uppercase"
                                  style={{ color: "#013E01" }}
                                >
                                  {t("stockValuation.original_price")}
                                </th>
                                <th
                                  className="px-3 py-2 text-left text-xs font-medium uppercase"
                                  style={{ color: "#013E01" }}
                                >
                                  {t("stockValuation.currency")}
                                </th>
                                <th
                                  className="px-3 py-2 text-left text-xs font-medium uppercase"
                                  style={{ color: "#013E01" }}
                                >
                                  {t("stockValuation.lot_value")}
                                </th>
                                <th
                                  className="px-3 py-2 text-left text-xs font-medium uppercase"
                                  style={{ color: "#013E01" }}
                                >
                                  {t("stockValuation.entered_date")}
                                </th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {product.lots.map((lot: any, index: number) => (
                                <tr
                                  key={lot.lotId}
                                  className={index === 0 ? "bg-yellow-50" : ""}
                                >
                                  <td className="px-3 py-2 text-sm">
                                    {lot.lotId}
                                    {index === 0 && (
                                      <span className="ml-2 px-2 py-1 bg-yellow-200 text-yellow-800 text-xs rounded">
                                        FIFO
                                      </span>
                                    )}
                                  </td>
                                  <td className="px-3 py-2 text-sm">
                                    {formatCurrency(lot.quantity)}
                                  </td>
                                  <td className="px-3 py-2 text-sm font-medium">
                                    {formatCurrency(lot.unitCost)} MRU
                                  </td>
                                  <td className="px-3 py-2 text-sm">
                                    {lot.originalUnitPrice
                                      ? formatCurrency(lot.originalUnitPrice)
                                      : "-"}
                                  </td>
                                  <td className="px-3 py-2 text-sm">
                                    {lot.currency || "MRU"}
                                    {lot.exchangeRate &&
                                      lot.exchangeRate !== 1 && (
                                        <span className="text-xs text-gray-500 ml-1">
                                          (×{lot.exchangeRate})
                                        </span>
                                      )}
                                  </td>
                                  <td
                                    className="px-3 py-2 text-sm font-semibold"
                                    style={{ color: "#013E01" }}
                                  >
                                    {formatCurrency(lot.lotValue)} MRU
                                  </td>
                                  <td className="px-3 py-2 text-sm text-gray-600">
                                    {format(
                                      new Date(lot.enteredAt),
                                      "dd/MM/yyyy",
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* No Data State */}
      {!isLoading && !currentData && (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <Package size={48} className="mx-auto text-gray-400" />
          <p className="mt-4 text-gray-600">{t("stockValuation.no_data")}</p>
        </div>
      )}
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("stockValuation.title"),
})(StockValuation);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

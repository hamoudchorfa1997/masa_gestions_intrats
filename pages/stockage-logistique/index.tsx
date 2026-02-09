import { withAppLayout } from "@/components/layout/withAppLayout";
import { Table } from "@/components/tables";
import {
  Eye,
  Edit2Icon,
  Plus,
  ChevronRight,
  Building2,
  Package,
  ArrowRight,
  ArrowLeft,
  Loader,
  MapPin,
  AlertCircle,
} from "lucide-react";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useState } from "react";
import React from "react";

import { useStocks } from "@/lib/api/hooks/useStock";
import { useRouter } from "next/router";
import { useMemo } from "react";
import { useDebounce } from "use-debounce";
import { useTranslation } from "react-i18next";
import Link from "next/link";
import { useAllLots } from "@/lib/api/hooks/useLots";
import { useProducts } from "@/lib/api/hooks/useProduct";

function StockageAndLogistique() {
  const router = useRouter();
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 500);
  const [selectedEntrepotId, setSelectedEntrepotId] = useState<string | null>(
    null,
  );
  const [showDetails, setShowDetails] = useState(false);

  // Reset page when search changes
  React.useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const { data: stocks, isLoading } = useStocks({
    page,
    limit: pageSize,
    search: debouncedSearch,
  });

  const { data: allLots, isLoading: lotsLoading } = useAllLots(
    showDetails && !!selectedEntrepotId,
  );
  const { data: products } = useProducts();

  // Get selected entrepot data
  const selectedEntrepot = stocks?.data?.find(
    (s: any) => s._id === selectedEntrepotId,
  );
  const selectedEntrepotLots = React.useMemo(() => {
    if (!selectedEntrepot || !allLots) return [];
    return allLots.filter((lot) => lot.entrepotId === selectedEntrepotId);
  }, [selectedEntrepot, allLots, selectedEntrepotId]);

  const columns = [
    {
      header: t("common.warehouse") || "Entrepôt",
      accessorKey: "name",
      cell: ({ row }: any) => row.original.name ?? "-",
    },
    {
      header: t("common.product") || "Produit",
      accessorKey: "productsData",
      meta: {
        cellClassName: "!p-0",
      },
      cell: ({ row }: any) => {
        const productsData = row.original.productsData;
        if (!productsData?.length) return "-";

        return (
          <div>
            {productsData.map((product: any, i: number) => (
              <div
                key={i}
                className={
                  i !== productsData.length - 1
                    ? "border-b border-gray-300"
                    : ""
                }
              >
                <div className="px-5 py-2.5">
                  {product.product?.name || "Produit inconnu"}
                </div>
              </div>
            ))}
          </div>
        );
      },
    },
    {
      header: t("common.theoretical_quantity") || "Quantité Théorique",
      accessorKey: "productsData",
      meta: {
        cellClassName: "!p-0",
      },
      cell: ({ row }: any) => {
        const productsData = row.original.productsData;
        if (!productsData?.length) return "-";

        return (
          <div>
            {productsData.map((product: any, i: number) => (
              <div
                key={i}
                className={
                  i !== productsData.length - 1
                    ? "border-b border-gray-300"
                    : ""
                }
              >
                <div className="px-5 py-2.5">
                  {product.totalTheoreticalQuantity}{" "}
                  {product.product?.unit || ""}
                </div>
              </div>
            ))}
          </div>
        );
      },
    },
    {
      header: t("common.actual_quantity") || "Quantité Réelle",
      accessorKey: "productsData",
      meta: {
        cellClassName: "!p-0",
      },
      cell: ({ row }: any) => {
        const productsData = row.original.productsData;
        if (!productsData?.length) return "-";

        return (
          <div>
            {productsData.map((product: any, i: number) => (
              <div
                key={i}
                className={
                  i !== productsData.length - 1
                    ? "border-b border-gray-300"
                    : ""
                }
              >
                <div className="px-5 py-2.5">
                  {product.totalQuantity} {product.product?.unit || ""}
                </div>
              </div>
            ))}
          </div>
        );
      },
    },
    {
      header: t("common.difference") || "Différence",
      accessorKey: "productsData",
      meta: {
        cellClassName: "!p-0",
      },
      cell: ({ row }: any) => {
        const productsData = row.original.productsData;
        if (!productsData?.length) return "-";

        return (
          <div>
            {productsData.map((product: any, i: number) => {
              const difference =
                product.totalQuantity - product.totalTheoreticalQuantity;
              let indicatorColor = "text-gray-400"; // Equal
              let icon = "−";

              if (difference > 0) {
                indicatorColor = "text-green-500";
                icon = "+";
              } else if (difference < 0) {
                indicatorColor = "text-red-500";
                icon = "−";
              }

              return (
                <div
                  key={i}
                  className={
                    i !== productsData.length - 1
                      ? "border-b border-gray-300"
                      : ""
                  }
                >
                  <div className="px-5 py-2.5">
                    <span className={indicatorColor}>
                      {icon} {Math.abs(difference)}{" "}
                      {product.product?.unit || ""}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        );
      },
    },
    {
      header: t("common.last_verified") || "Dernière Vérification",
      accessorKey: "stocks",
      meta: {
        cellClassName: "!p-0",
      },
      cell: ({ row }: any) => {
        const stocks = row.original.stocks;
        if (!stocks?.length) return "-";

        return (
          <div>
            {stocks.map((stock: any, i: number) => (
              <div
                key={i}
                className={
                  i !== stocks.length - 1 ? "border-b border-gray-300" : ""
                }
              >
                <div className="px-5 py-2.5">
                  {stock.lastVerifiedAt
                    ? new Date(stock.lastVerifiedAt).toLocaleDateString(
                        "fr-FR",
                        {
                          year: "numeric",
                          month: "2-digit",
                          day: "2-digit",
                        },
                      )
                    : "-"}
                </div>
              </div>
            ))}
          </div>
        );
      },
    },
    {
      header: t("actions.actions") || "Actions",
      accessorKey: "_id",
      cell: ({ row }: any) => {
        return (
          <div className="flex gap-2">
            {/* VIEW DETAILS */}
            <button
              onClick={() => {
                setSelectedEntrepotId(row.original._id);
                setShowDetails(true);
              }}
              className="bg-green-100 hover:bg-green-200 p-2 rounded-full text-green-600 transition-colors"
              title={t("Voir les stocks")}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        );
      },
    },
  ];

  const paginationData = useMemo(
    () => ({
      page: stocks?.pagination.page || 1,
      pageSize: stocks?.pagination.limit || 10,
      total: stocks?.pagination.total || 0,
      totalPages: stocks?.pagination.totalPages || 0,
    }),
    [stocks],
  );

  return (
    <div>
      <Table
        columns={columns}
        data={stocks?.data || []}
        addNewRowButton={true}
        addNewRowButtonHref="/stockage-logistique/move-stock"
        addNewRowButtonText={t("Mouvement de stock")}
        loading={isLoading}
        isSearchable={true}
        onSearchChange={setSearch}
        searchValue={search}
        useBackendSearch={true}
        pageSizeOptions={[5, 10, 20, 50]}
        pagination={paginationData}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
      />

      {/* Stock Details Modal */}
      {showDetails && selectedEntrepot && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-6xl w-full max-h-[95vh] overflow-y-auto">
            <div className="sticky top-0 bg-[#f2f7f2] p-6 border-b flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-[#013E01]">
                  {t("Stock détaillé")} - {selectedEntrepot.name}
                </h2>
                {selectedEntrepot.location && (
                  <p className="text-sm text-gray-600 mt-1 flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    {selectedEntrepot.location}
                  </p>
                )}
              </div>
              <button
                onClick={() => {
                  setShowDetails(false);
                  setSelectedEntrepotId(null);
                }}
                className="text-gray-500 hover:text-gray-700 font-bold text-2xl"
              >
                ×
              </button>
            </div>

            <div className="p-6">
              {lotsLoading && (
                <div className="flex items-center justify-center py-12">
                  <Loader className="w-6 h-6 animate-spin text-blue-600 mr-2" />
                  <span className="text-gray-600">
                    {t("Chargement des données...")}
                  </span>
                </div>
              )}

              {!lotsLoading && (
                <>
                  {/* Products Stock Table */}
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-gray-700" />
                      {t("Produits")}
                    </h3>
                    <div className="bg-white rounded-lg border overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-[#f2f7f2]">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-bold text-[#013E01]">
                              {t("Produit")}
                            </th>
                            <th className="px-6 py-3 text-center text-xs font-bold text-[#013E01]">
                              {t("Lots")}
                            </th>
                            <th className="px-6 py-3 text-center text-xs font-bold text-[#013E01]">
                              {t("Quantité Totale")}
                            </th>
                            <th className="px-6 py-3 text-center text-xs font-bold text-[#013E01]">
                              {t("Quantité Active")}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {Array.from(
                            new Map(
                              selectedEntrepotLots.map((lot) => [
                                lot.productId,
                                lot.productId,
                              ]),
                            ).entries(),
                          ).map(([productId]) => {
                            const productLots = selectedEntrepotLots.filter(
                              (l) => l.productId === productId,
                            );
                            const totalQty = productLots.reduce(
                              (sum, l) => sum + l.quantity,
                              0,
                            );
                            const activeQty = productLots.reduce(
                              (sum, l) =>
                                l.quantity > 0 ? sum + l.quantity : sum,
                              0,
                            );
                            const productName =
                              products?.data?.find(
                                (p: any) => p._id === productId,
                              )?.name || "N/A";

                            return (
                              <tr key={productId} className="hover:bg-gray-50">
                                <td className="px-6 py-4">{productName}</td>
                                <td className="px-6 py-4 text-center font-semibold">
                                  {productLots.length}
                                </td>
                                <td className="px-6 py-4 text-center">
                                  <span className="px-3 py-1 rounded-full bg-green-100 text-green-800 font-semibold">
                                    {totalQty}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-center">
                                  <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 font-semibold">
                                    {activeQty}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Lots Details Table */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <Package className="w-5 h-5 text-gray-700" />
                      {t("Détail des lots")}
                    </h3>
                    <div className="bg-white rounded-lg border overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-[#f2f7f2]">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-bold text-[#013E01]">
                              {t("N° Lot")}
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-[#013E01]">
                              {t("Produit")}
                            </th>
                            <th className="px-6 py-3 text-center text-xs font-bold text-[#013E01]">
                              {t("Quantité")}
                            </th>
                            <th className="px-6 py-3 text-center text-xs font-bold text-[#013E01]">
                              {t("Qualité")}
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-[#013E01]">
                              {t("Source")}
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-[#013E01]">
                              {t("Date d'entrée")}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {selectedEntrepotLots.length === 0 ? (
                            <tr>
                              <td
                                colSpan={6}
                                className="px-6 py-8 text-center text-gray-500"
                              >
                                {t("Aucun lot")}
                              </td>
                            </tr>
                          ) : (
                            selectedEntrepotLots.map((lot) => {
                              const getSourceTypeLabel = (
                                sourceType: string,
                              ) => {
                                const sources: Record<
                                  string,
                                  { icon: React.ReactNode; label: string }
                                > = {
                                  RECEPTION: {
                                    icon: (
                                      <AlertCircle className="w-4 h-4 text-blue-600" />
                                    ),
                                    label: "Réception",
                                  },
                                  TRANSFER: {
                                    icon: (
                                      <ArrowRight className="w-4 h-4 text-green-600" />
                                    ),
                                    label: "Transfert",
                                  },
                                  RETURN: {
                                    icon: (
                                      <ArrowLeft className="w-4 h-4 text-orange-600" />
                                    ),
                                    label: "Retour",
                                  },
                                  MIGRATION: {
                                    icon: (
                                      <Package className="w-4 h-4 text-purple-600" />
                                    ),
                                    label: "Migration",
                                  },
                                };
                                return sources[sourceType] || sourceType;
                              };

                              return (
                                <tr key={lot._id} className="hover:bg-gray-50">
                                  <td className="px-6 py-4">
                                    <code className="bg-gray-100 px-2 py-1 rounded text-xs font-mono">
                                      {lot.lotId}
                                    </code>
                                  </td>
                                  <td className="px-6 py-4 text-sm">
                                    {
                                      products?.data?.find(
                                        (p: any) => p._id === lot.productId,
                                      )?.name
                                    }
                                  </td>
                                  <td className="px-6 py-4 text-center">
                                    <span
                                      className={`px-3 py-1 rounded-full ${
                                        lot.quantity === 0
                                          ? "bg-red-100 text-red-800"
                                          : "bg-green-100 text-green-800"
                                      }`}
                                    >
                                      {lot.quantity}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4 text-center">
                                    <span
                                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                                        lot.qualityStatus.toUpperCase() ===
                                        "GOOD"
                                          ? "bg-green-100 text-green-800"
                                          : lot.qualityStatus.toUpperCase() ===
                                              "DAMAGED"
                                            ? "bg-red-100 text-red-800"
                                            : "bg-yellow-100 text-yellow-800"
                                      }`}
                                    >
                                      {lot.qualityStatus}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4 text-sm">
                                    <div className="flex items-center gap-2">
                                      {getSourceTypeLabel(lot.sourceType).icon}
                                      {getSourceTypeLabel(lot.sourceType).label}
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 text-sm">
                                    {new Date(lot.enteredAt).toLocaleDateString(
                                      "fr-FR",
                                    )}
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.stockage-logistique"),
})(StockageAndLogistique);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

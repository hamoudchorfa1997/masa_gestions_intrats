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
  History,
  CheckCircle,
  XCircle,
  ArrowUpRight,
  ArrowDownLeft,
  GitBranch,
} from "lucide-react";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useState, useEffect } from "react";
import React from "react";
import ReactDOM from "react-dom";

import { useStocks } from "@/lib/api/hooks/useStock";
import { useRouter } from "next/router";
import { useMemo } from "react";
import { useDebounce } from "use-debounce";
import { useTranslation } from "react-i18next";
import { useAllLots } from "@/lib/api/hooks/useLots";
import { useProducts } from "@/lib/api/hooks/useProduct";
import { useLotHistory } from "@/lib/api/hooks/useLotHistory";
import Restricted from "@/components/restricted/Restricted";
import { PERMISSIONS } from "@/constants/permissions";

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
  const [selectedLotId, setSelectedLotId] = useState<string | null>(null);
  const [showLotHistory, setShowLotHistory] = useState(false);
  const [portalRoot, setPortalRoot] = React.useState<HTMLElement | null>(null);

  // Setup portal root on mount
  useEffect(() => {
    setPortalRoot(document.body);
  }, []);

  // Fetch lot history when a lot is selected
  const { data: lotHistory, isLoading: historyLoading } = useLotHistory(
    showLotHistory ? selectedLotId : null,
  );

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
    <Restricted
      permission={PERMISSIONS.STOCKAGE_LOGISTIQUE.READ}
      showFallback={true}
    >
      <div>
        <Table
          columns={columns}
          data={stocks?.data || []}
          addNewRowButton={true}
          addNewRowButtonHref="/stockage-logistique/move-stock"
          addNewRowButtonText={t("Mouvement de stock")}
          addNewRowButtonPermission={PERMISSIONS.STOCKAGE_LOGISTIQUE.MOVE_STOCK}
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

        {portalRoot && showDetails && selectedEntrepot
          ? ReactDOM.createPortal(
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
                                  const productLots =
                                    selectedEntrepotLots.filter(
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
                                    <tr
                                      key={productId}
                                      className="hover:bg-gray-50"
                                    >
                                      <td className="px-6 py-4">
                                        {productName}
                                      </td>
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
                                  <th className="px-6 py-3 text-center text-xs font-bold text-[#013E01]">
                                    {t("actions.actions") || "Actions"}
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-200">
                                {selectedEntrepotLots.length === 0 ? (
                                  <tr>
                                    <td
                                      colSpan={7}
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
                                      };
                                      return sources[sourceType] || sourceType;
                                    };

                                    return (
                                      <tr
                                        key={lot._id}
                                        className="hover:bg-gray-50"
                                      >
                                        <td className="px-6 py-4">
                                          <code className="bg-gray-100 px-2 py-1 rounded text-xs font-mono">
                                            {lot.lotId}
                                          </code>
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                          {
                                            products?.data?.find(
                                              (p: any) =>
                                                p._id === lot.productId,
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
                                            {
                                              getSourceTypeLabel(lot.sourceType)
                                                .icon
                                            }
                                            {
                                              getSourceTypeLabel(lot.sourceType)
                                                .label
                                            }
                                          </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                          {new Date(
                                            lot.enteredAt,
                                          ).toLocaleDateString("fr-FR")}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                          <button
                                            onClick={() => {
                                              setSelectedLotId(lot.lotId);
                                              setShowLotHistory(true);
                                            }}
                                            className="bg-blue-100 hover:bg-blue-200 p-2 rounded-full text-blue-600 transition-colors"
                                            title={t("Voir l'historique")}
                                          >
                                            <History className="w-4 h-4" />
                                          </button>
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
              </div>,
              portalRoot,
            )
          : null}

        {portalRoot && showLotHistory && selectedLotId
          ? ReactDOM.createPortal(
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-lg max-w-4xl w-full max-h-[95vh] overflow-y-auto">
                  <div className="sticky top-0 bg-[#f2f7f2] p-6 border-b flex justify-between items-center">
                    <div>
                      <h2 className="text-xl font-bold text-[#013E01] flex items-center gap-2">
                        <History className="w-5 h-5" />
                        {t("Historique du lot")} - {selectedLotId}
                      </h2>
                    </div>
                    <button
                      onClick={() => {
                        setShowLotHistory(false);
                        setSelectedLotId(null);
                      }}
                      className="text-gray-500 hover:text-gray-700 font-bold text-2xl"
                    >
                      ×
                    </button>
                  </div>

                  <div className="p-6">
                    {historyLoading && (
                      <div className="flex items-center justify-center py-12">
                        <Loader className="w-6 h-6 animate-spin text-blue-600 mr-2" />
                        <span className="text-gray-600">
                          {t("Chargement de l'historique...")}
                        </span>
                      </div>
                    )}

                    {!historyLoading && lotHistory && (
                      <>
                        {/* Summary Info */}
                        <div className="mb-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                              <p className="text-xs text-gray-600 uppercase font-semibold">
                                Statut
                              </p>
                              <p className="text-lg font-bold text-[#013E01]">
                                {lotHistory.summary.currentStatus}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-600 uppercase font-semibold">
                                Quantité Actuelle
                              </p>
                              <p className="text-lg font-bold text-[#013E01]">
                                {lotHistory.lot.currentQuantity}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-600 uppercase font-semibold">
                                Total Événements
                              </p>
                              <p className="text-lg font-bold text-[#013E01]">
                                {lotHistory.summary.totalEvents}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-600 uppercase font-semibold">
                                Qualité
                              </p>
                              <p className="text-lg font-bold text-[#013E01]">
                                {lotHistory.lot.qualityStatus || "N/A"}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Lineage Section */}
                        {lotHistory.lineage && (
                          <div className="mb-8 p-4 bg-amber-50 rounded-lg border border-amber-200">
                            <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                              <GitBranch className="w-4 h-4" />
                              Lignée origines du lot
                            </h3>
                            {lotHistory.lineage.parents &&
                            lotHistory.lineage.parents.length > 0 ? (
                              <div className="space-y-2 text-sm">
                                {lotHistory.lineage.parents.map(
                                  (parent: any, idx: number) => (
                                    <div
                                      key={idx}
                                      className="pl-4 border-l-2 border-amber-300 py-1"
                                    >
                                      <p className="text-gray-700">
                                        <span className="font-semibold">
                                          {parent.lotId}
                                        </span>
                                        {parent.entrepot && (
                                          <span className="ml-2 text-gray-600">
                                            de{" "}
                                            <span className="font-medium">
                                              {parent.entrepot.name}
                                            </span>
                                          </span>
                                        )}
                                      </p>
                                      {parent.parents &&
                                        parent.parents.length > 0 && (
                                          <p className="text-xs text-gray-500 mt-1">
                                            {parent.parents
                                              .map((gp: any) => gp.lotId)
                                              .join(", ")}{" "}
                                            (origines ultérieures)
                                          </p>
                                        )}
                                    </div>
                                  ),
                                )}
                              </div>
                            ) : (
                              <p className="text-gray-600 text-sm italic">
                                {lotHistory.lot.sourceType === "RECEPTION"
                                  ? "Lot créé par réception"
                                  : "Lot d'origine, pas de prédécesseur"}
                              </p>
                            )}
                          </div>
                        )}

                        {/* Timeline */}
                        <div>
                          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                            <Package className="w-5 h-5 text-gray-700" />
                            Chronologie des événements
                          </h3>

                          {lotHistory.timeline.length === 0 ? (
                            <p className="text-gray-500 text-center py-8">
                              Aucun événement enregistré
                            </p>
                          ) : (
                            <div className="relative">
                              {/* Timeline line */}
                              <div className="absolute left-6 top-0 bottom-0 w-1 bg-gray-300"></div>

                              {/* Timeline events */}
                              <div className="space-y-6">
                                {lotHistory.timeline.map(
                                  (event: any, index: number) => {
                                    const getEventIcon = (
                                      eventType: string,
                                    ) => {
                                      switch (eventType) {
                                        case "CREATED":
                                          return (
                                            <CheckCircle className="w-4 h-4 text-green-600" />
                                          );
                                        case "MOVED":
                                          return (
                                            <ArrowRight className="w-4 h-4 text-blue-600" />
                                          );
                                        case "RETURN":
                                          return (
                                            <ArrowLeft className="w-4 h-4 text-orange-600" />
                                          );
                                        case "DAMAGE":
                                          return (
                                            <AlertCircle className="w-4 h-4 text-red-600" />
                                          );
                                        case "LOSS":
                                          return (
                                            <XCircle className="w-4 h-4 text-red-600" />
                                          );
                                        case "DISPOSAL":
                                          return (
                                            <XCircle className="w-4 h-4 text-purple-600" />
                                          );
                                        case "ADJUSTMENT":
                                          return event.details
                                            ?.adjustmentType === "ADDITION" ? (
                                            <ArrowUpRight className="w-4 h-4 text-green-600" />
                                          ) : (
                                            <ArrowDownLeft className="w-4 h-4 text-red-600" />
                                          );
                                        default:
                                          return (
                                            <AlertCircle className="w-4 h-4 text-gray-600" />
                                          );
                                      }
                                    };

                                    const getEventLabel = (
                                      eventType: string,
                                      event: any,
                                    ) => {
                                      const labels: Record<string, string> = {
                                        CREATED: "Création du lot",
                                        RECEPTION: "Réception de lot",
                                        TRANSFER: "Transfert entre entrepôts",

                                        RETURN: "Retour de stock",
                                        DAMAGE: "Stock endommagé",
                                        LOSS: "Perte de stock",
                                        DISPOSAL: "Élimination de stock",
                                        ADJUSTMENT: "Ajustement de stock",
                                      };
                                      return labels[eventType] || eventType;
                                    };

                                    // Determine if event adds or removes quantity
                                    const getQuantityDirection = (
                                      event: any,
                                    ): "in" | "out" | "neutral" => {
                                      const type = event.type || event.event;
                                      const currentEntrepotId =
                                        lotHistory.lot.entrepot?._id;

                                      switch (type) {
                                        // Events that ADD quantity
                                        case "RECEPTION":
                                        case "RECEIVED":

                                        // For transfers, check if this lot is source or destination
                                        case "TRANSFER":
                                        case "MOVED":
                                          // If event has from/to info, compare with current lot's warehouse
                                          if (event.from && event.to) {
                                            const fromId =
                                              event.from._id || event.from;
                                            const toId =
                                              event.to._id || event.to;

                                            // If current lot warehouse is destination: green (adding)
                                            if (
                                              currentEntrepotId ===
                                              (typeof toId === "string"
                                                ? toId
                                                : toId._id)
                                            ) {
                                              return "in";
                                            }
                                            // If current lot warehouse is source: red (removing)
                                            if (
                                              currentEntrepotId ===
                                              (typeof fromId === "string"
                                                ? fromId
                                                : fromId._id)
                                            ) {
                                              return "out";
                                            }
                                          }
                                          // For new lots created by transfer: green
                                          if (
                                            event.event === "CREATED" ||
                                            event.event === "MOVED"
                                          ) {
                                            return "in";
                                          }
                                          return "neutral";

                                        // Events that REMOVE quantity
                                        case "RETURN":
                                        case "DAMAGE":
                                        case "LOSS":
                                        case "DISPOSAL":
                                          return "out";

                                        case "ADJUSTMENT":
                                          return event.adjustmentType ===
                                            "ADDITION"
                                            ? "in"
                                            : "out";

                                        default:
                                          return "neutral";
                                      }
                                    };

                                    const getTimelineDotColor = (
                                      event: any,
                                    ): string => {
                                      const direction =
                                        getQuantityDirection(event);
                                      const type = event.type || event.event;

                                      if (direction === "in") {
                                        return "bg-green-50 border-green-300"; // Green for incoming
                                      } else if (direction === "out") {
                                        return "bg-red-50 border-red-300"; // Red for outgoing
                                      }

                                      // Neutral colors by type
                                      switch (type) {
                                        case "CREATED":
                                          return "bg-green-50 border-green-300";
                                        case "MOVED":
                                        case "TRANSFER":
                                          return "bg-blue-50 border-blue-300";
                                        case "RECEPTION":
                                        case "RECEIVED":
                                          return "bg-green-50 border-green-300";
                                        default:
                                          return "bg-gray-50 border-gray-300";
                                      }
                                    };

                                    const getEventBgColor = (
                                      event: any,
                                    ): string => {
                                      const direction =
                                        getQuantityDirection(event);
                                      const type = event.type || event.event;

                                      if (direction === "in") {
                                        return "bg-green-50 border-green-200"; // Green for incoming
                                      } else if (direction === "out") {
                                        return "bg-red-50 border-red-200"; // Red for outgoing
                                      }

                                      // Neutral colors by type
                                      switch (type) {
                                        case "CREATED":
                                          return "bg-green-50 border-green-200";
                                        case "MOVED":
                                        case "TRANSFER":
                                          return "bg-blue-50 border-blue-200";
                                        case "RECEPTION":
                                        case "RECEIVED":
                                          return "bg-green-50 border-green-200";
                                        case "RETURN":
                                          return "bg-orange-50 border-orange-200";
                                        case "DAMAGE":
                                        case "LOSS":
                                          return "bg-red-50 border-red-200";
                                        case "DISPOSAL":
                                          return "bg-purple-50 border-purple-200";
                                        case "ADJUSTMENT":
                                          return "bg-yellow-50 border-yellow-200";
                                        default:
                                          return "bg-gray-50 border-gray-200";
                                      }
                                    };

                                    return (
                                      <div key={index} className="flex gap-4">
                                        {/* Timeline dot */}
                                        <div className="relative flex flex-col items-center">
                                          <div
                                            className={`w-12 h-12 rounded-full border-4 flex items-center justify-center z-10 relative ${getTimelineDotColor(
                                              event,
                                            )}`}
                                          >
                                            {getEventIcon(
                                              event.type || event.event,
                                            )}
                                          </div>
                                        </div>

                                        {/* Event content */}
                                        <div
                                          className={`flex-1 pb-6 p-4 rounded-lg border ${getEventBgColor(
                                            event,
                                          )}`}
                                        >
                                          <div className="flex items-start justify-between">
                                            <div>
                                              <h4 className="font-semibold text-[#013E01]">
                                                {getEventLabel(
                                                  event.type || event.event,
                                                  event,
                                                )}
                                              </h4>
                                              <p className="text-xs text-gray-600 mt-1">
                                                {new Date(
                                                  event.timestamp,
                                                ).toLocaleDateString("fr-FR", {
                                                  year: "numeric",
                                                  month: "long",
                                                  day: "numeric",
                                                  hour: "2-digit",
                                                  minute: "2-digit",
                                                })}
                                              </p>
                                            </div>
                                          </div>

                                          {/* Event specific details */}
                                          <div className="mt-3 space-y-1 text-sm">
                                            {event.reason && (
                                              <p>
                                                <span className="text-gray-600">
                                                  Raison:{" "}
                                                </span>
                                                <span className="font-medium">
                                                  {event.reason}
                                                </span>
                                              </p>
                                            )}

                                            {event.quantity && (
                                              <div>
                                                {/* Only show detailed quantities for operation events (RETURN, DAMAGE, LOSS, DISPOSAL, ADJUSTMENT) */}
                                                {event.event === "MODIFIED" && (
                                                  <>
                                                    <p className="text-gray-600">
                                                      Quantités:
                                                    </p>
                                                    <div className="ml-2 space-y-0.5 text-xs">
                                                      {event.quantityType ===
                                                        "return" && (
                                                        <>
                                                          <p>
                                                            Avant:{" "}
                                                            <span className="font-mono">
                                                              {
                                                                event.quantity
                                                                  .previous
                                                              }
                                                            </span>
                                                          </p>
                                                          <p>
                                                            Retournée:{" "}
                                                            <span className="font-mono font-bold text-orange-600">
                                                              {
                                                                event.quantity
                                                                  .returned
                                                              }
                                                            </span>
                                                          </p>
                                                          <p>
                                                            Après:{" "}
                                                            <span className="font-mono font-bold">
                                                              {
                                                                event.quantity
                                                                  .new
                                                              }
                                                            </span>
                                                          </p>
                                                        </>
                                                      )}

                                                      {event.quantityType ===
                                                        "damage" && (
                                                        <>
                                                          <p>
                                                            Avant:{" "}
                                                            <span className="font-mono">
                                                              {
                                                                event.quantity
                                                                  .previous
                                                              }
                                                            </span>
                                                          </p>
                                                          <p>
                                                            Endommagée:{" "}
                                                            <span className="font-mono font-bold text-red-600">
                                                              {
                                                                event.quantity
                                                                  .damaged
                                                              }
                                                            </span>
                                                          </p>
                                                          <p>
                                                            Après:{" "}
                                                            <span className="font-mono font-bold">
                                                              {
                                                                event.quantity
                                                                  .new
                                                              }
                                                            </span>
                                                          </p>
                                                        </>
                                                      )}

                                                      {event.quantityType ===
                                                        "loss" && (
                                                        <>
                                                          <p>
                                                            Avant:{" "}
                                                            <span className="font-mono">
                                                              {
                                                                event.quantity
                                                                  .previous
                                                              }
                                                            </span>
                                                          </p>
                                                          <p>
                                                            Perdue:{" "}
                                                            <span className="font-mono font-bold text-red-600">
                                                              {
                                                                event.quantity
                                                                  .lost
                                                              }
                                                            </span>
                                                          </p>
                                                          <p>
                                                            Après:{" "}
                                                            <span className="font-mono font-bold">
                                                              {
                                                                event.quantity
                                                                  .new
                                                              }
                                                            </span>
                                                          </p>
                                                        </>
                                                      )}

                                                      {event.quantityType ===
                                                        "disposal" && (
                                                        <>
                                                          <p>
                                                            Avant:{" "}
                                                            <span className="font-mono">
                                                              {
                                                                event.quantity
                                                                  .previous
                                                              }
                                                            </span>
                                                          </p>
                                                          <p>
                                                            Éliminée:{" "}
                                                            <span className="font-mono font-bold text-purple-600">
                                                              {
                                                                event.quantity
                                                                  .disposed
                                                              }
                                                            </span>
                                                          </p>
                                                          <p>
                                                            Après:{" "}
                                                            <span className="font-mono font-bold">
                                                              {
                                                                event.quantity
                                                                  .new
                                                              }
                                                            </span>
                                                          </p>
                                                        </>
                                                      )}

                                                      {event.quantityType ===
                                                        "adjustment" && (
                                                        <>
                                                          <p>
                                                            Avant:{" "}
                                                            <span className="font-mono">
                                                              {
                                                                event.quantity
                                                                  .previous
                                                              }
                                                            </span>
                                                          </p>
                                                          <p>
                                                            Ajustement:{" "}
                                                            <span
                                                              className={`font-mono font-bold ${
                                                                event.adjustmentType ===
                                                                "ADDITION"
                                                                  ? "text-green-600"
                                                                  : "text-red-600"
                                                              }`}
                                                            >
                                                              {event.adjustmentType ===
                                                              "ADDITION"
                                                                ? "+"
                                                                : "-"}
                                                              {
                                                                event.quantity
                                                                  .adjusted
                                                              }
                                                            </span>
                                                          </p>
                                                          <p>
                                                            Après:{" "}
                                                            <span className="font-mono font-bold">
                                                              {
                                                                event.quantity
                                                                  .new
                                                              }
                                                            </span>
                                                          </p>
                                                        </>
                                                      )}
                                                    </div>
                                                  </>
                                                )}

                                                {/* For creation/movement events, show simple quantity display */}
                                                {event.event !== "MODIFIED" &&
                                                  event.quantityType ===
                                                    "transferred" && (
                                                    <div>
                                                      <p className="text-gray-600">
                                                        {event.type ===
                                                        "RECEPTION"
                                                          ? "Quantité reçue:"
                                                          : event.type ===
                                                                "TRANSFER" ||
                                                              event.type ===
                                                                "MOVED"
                                                            ? "Quantité transférée:"
                                                            : "Quantité:"}
                                                      </p>
                                                      <div className="ml-2 space-y-0.5 text-xs">
                                                        <p>
                                                          <span
                                                            className={`font-mono font-bold ${
                                                              event.type ===
                                                              "RECEPTION"
                                                                ? "text-green-600"
                                                                : "text-blue-600"
                                                            }`}
                                                          >
                                                            {event.quantity}
                                                          </span>
                                                        </p>
                                                      </div>
                                                    </div>
                                                  )}

                                                {/* For creation events without quantityType, show initial quantity */}
                                                {event.event !== "MODIFIED" &&
                                                  !event.quantityType &&
                                                  typeof event.quantity ===
                                                    "number" && (
                                                    <div>
                                                      <p className="text-gray-600">
                                                        Quantité initiale:
                                                      </p>
                                                      <div className="ml-2 space-y-0.5 text-xs">
                                                        <p>
                                                          <span className="font-mono font-bold text-green-600">
                                                            {event.quantity}
                                                          </span>
                                                        </p>
                                                      </div>
                                                    </div>
                                                  )}
                                              </div>
                                            )}

                                            {event.from && event.to && (
                                              <p>
                                                <span className="text-gray-600">
                                                  De{" "}
                                                </span>
                                                <span className="font-medium">
                                                  {event.from.name || "N/A"}
                                                </span>
                                                <span className="text-gray-600">
                                                  {" "}
                                                  vers{" "}
                                                </span>
                                                <span className="font-medium">
                                                  {event.to.name || "N/A"}
                                                </span>
                                              </p>
                                            )}

                                            {event.details?.damageSeverity && (
                                              <p>
                                                <span className="text-gray-600">
                                                  Sévérité:{" "}
                                                </span>
                                                <span
                                                  className={`px-2 py-0.5 rounded text-xs font-medium ${
                                                    event.details
                                                      .damageSeverity ===
                                                    "SEVERE"
                                                      ? "bg-red-200 text-red-800"
                                                      : event.details
                                                            .damageSeverity ===
                                                          "MODERATE"
                                                        ? "bg-orange-200 text-orange-800"
                                                        : "bg-yellow-200 text-yellow-800"
                                                  }`}
                                                >
                                                  {event.details.damageSeverity}
                                                </span>
                                              </p>
                                            )}

                                            {event.details?.disposalMethod && (
                                              <p>
                                                <span className="text-gray-600">
                                                  Méthode:{" "}
                                                </span>
                                                <span className="font-medium">
                                                  {event.details.disposalMethod}
                                                </span>
                                              </p>
                                            )}

                                            {event.details?.notes && (
                                              <p>
                                                <span className="text-gray-600">
                                                  Notes:{" "}
                                                </span>
                                                <span className="italic">
                                                  {event.details.notes}
                                                </span>
                                              </p>
                                            )}

                                            {event.createdBy && (
                                              <p className="text-xs text-gray-500 mt-2 pt-2 border-t border-gray-300">
                                                Par:{" "}
                                                <span className="font-medium">
                                                  {typeof event.createdBy ===
                                                  "string"
                                                    ? event.createdBy
                                                    : event.createdBy?.name ||
                                                      event.createdBy?.email}
                                                </span>
                                              </p>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  },
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>,
              portalRoot,
            )
          : null}
      </div>
    </Restricted>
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

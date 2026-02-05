import { withAppLayout } from "@/components/layout/withAppLayout";
import { useTranslation } from "react-i18next";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useState, useEffect } from "react";
import { useEntrepots } from "@/lib/api/hooks/useEntrepots";
import { useProducts } from "@/lib/api/hooks/useProduct";
import {
  useAllLots,
  useLotTraceability,
  IAvailableLot,
} from "@/lib/api/hooks/useLots";
import { format } from "date-fns";
import { Search, Filter, Box, MapPin } from "lucide-react";
import { LotsTable } from "@/components/lots/LotsTable";

function LotsManagement() {
  const { t } = useTranslation();
  const { data: entrepots, isLoading: entrepotsLoading } = useEntrepots();
  const { data: products, isLoading: productsLoading } = useProducts();
  const { data: allLots, isLoading: lotsLoading } = useAllLots(
    !entrepotsLoading && !productsLoading,
  );

  const [view, setView] = useState<"entrepots" | "lots">("entrepots");
  const [filteredLots, setFilteredLots] = useState<IAvailableLot[]>([]);
  const [selectedLot, setSelectedLot] = useState<IAvailableLot | null>(null);
  const [showTraceability, setShowTraceability] = useState(false);
  const { data: traceabilityData } = useLotTraceability(
    showTraceability && selectedLot ? selectedLot.lotId : undefined,
    showTraceability && !!selectedLot,
  );

  // Filters
  const [filterEntrepot, setFilterEntrepot] = useState("");
  const [filterProduct, setFilterProduct] = useState("");
  const [filterQuality, setFilterQuality] = useState("");
  const [filterSourceType, setFilterSourceType] = useState("");
  const [searchLotId, setSearchLotId] = useState("");

  // Apply filters for lots view
  useEffect(() => {
    if (!allLots) return;

    let filtered = allLots;

    if (filterEntrepot) {
      filtered = filtered.filter((lot) => lot.entrepotId === filterEntrepot);
    }
    if (filterProduct) {
      filtered = filtered.filter((lot) => lot.productId === filterProduct);
    }
    if (filterQuality) {
      filtered = filtered.filter(
        (lot) =>
          lot.qualityStatus.toLowerCase() === filterQuality.toLowerCase(),
      );
    }
    if (filterSourceType) {
      filtered = filtered.filter((lot) => lot.sourceType === filterSourceType);
    }
    if (searchLotId) {
      filtered = filtered.filter((lot) =>
        lot.lotId.toLowerCase().includes(searchLotId.toLowerCase()),
      );
    }

    setFilteredLots(filtered);
  }, [
    allLots,
    filterEntrepot,
    filterProduct,
    filterQuality,
    filterSourceType,
    searchLotId,
  ]);

  const handleViewTraceability = (lot: IAvailableLot) => {
    setSelectedLot(lot);
    setShowTraceability(true);
  };

  const getProductName = (productId: string) => {
    return products?.data?.find((p: any) => p._id === productId)?.name || "N/A";
  };

  const getEntrepotName = (entrepotId: string) => {
    return (
      entrepots?.data?.find((e: any) => e._id === entrepotId)?.name || "N/A"
    );
  };

  const getQualityColor = (status: string) => {
    switch (status.toUpperCase()) {
      case "GOOD":
        return "bg-green-100 text-green-800";
      case "DAMAGED":
        return "bg-red-100 text-red-800";
      case "PARTIAL":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getSourceTypeLabel = (sourceType: string) => {
    const labels: Record<string, string> = {
      RECEPTION: "🔵 Réception",
      TRANSFER: "➡️ Transfert",
      RETURN: "⬅️ Retour",
      MIGRATION: "📦 Migration",
    };
    return labels[sourceType] || sourceType;
  };

  const getLotsForEntrepot = (entrepotId: string) => {
    return allLots?.filter((lot) => lot.entrepotId === entrepotId) || [];
  };

  const getTotalQuantityForEntrepot = (entrepotId: string) => {
    return getLotsForEntrepot(entrepotId).reduce(
      (sum, lot) => sum + lot.quantity,
      0,
    );
  };

  if (entrepotsLoading || productsLoading) {
    return <div className="p-8 text-center">{t("Chargement...")}</div>;
  }

  // Reusable Lot Table Component
  const LotTable = ({
    lots,
    isLoading,
  }: {
    lots: IAvailableLot[];
    isLoading: boolean;
  }) => (
    <LotsTable
      lots={lots.map((lot) => ({
        ...lot,
        productName: getProductName(lot.productId),
        entrepotName: getEntrepotName(lot.entrepotId),
      }))}
      isLoading={isLoading}
      onTraceability={handleViewTraceability}
      showEntrepot={view === "lots"}
    />
  );

  return (
    <div className="p-8 max-w-full">
      <h1 className="text-3xl font-bold mb-6">📦 {t("Gestion des Lots")}</h1>

      {/* View Toggle */}
      <div className="mb-6 flex gap-2 border-b">
        <button
          onClick={() => {
            setView("entrepots");
            setFilterEntrepot("");
            setFilterProduct("");
            setFilterQuality("");
            setFilterSourceType("");
            setSearchLotId("");
          }}
          className={`px-4 py-2 font-semibold border-b-2 transition flex items-center gap-2 ${
            view === "entrepots"
              ? "border-[#013E01] text-[#013E01]"
              : "border-transparent text-gray-600 hover:text-[#013E01]"
          }`}>
          <MapPin className="w-4 h-4" />
          {t("Par Entrepôt")}
        </button>
        <button
          onClick={() => setView("lots")}
          className={`px-4 py-2 font-semibold border-b-2 transition flex items-center gap-2 ${
            view === "lots"
              ? "border-[#013E01] text-[#013E01]"
              : "border-transparent text-gray-600 hover:text-[#013E01]"
          }`}>
          <Box className="w-4 h-4" />
          {t("Tous les Lots")}
        </button>
      </div>

      {/* ENTREPOT VIEW */}
      {view === "entrepots" && (
        <div className="space-y-6">
          {entrepots?.data?.map((entrepot: any) => {
            const entrepotsLots = getLotsForEntrepot(entrepot._id);
            const totalQty = getTotalQuantityForEntrepot(entrepot._id);

            return (
              <div
                key={entrepot._id}
                className="bg-white rounded-lg border-2 border-[#013E01] overflow-hidden">
                {/* Entrepot Header */}
                <div className="bg-[#f2f7f2] p-6 flex justify-between items-center border-b-2 border-[#013E01]">
                  <div>
                    <h2 className="text-2xl font-bold text-[#013E01]">
                      {entrepot.name}
                    </h2>
                    <p className="text-sm text-gray-600">
                      {entrepot.location || "Location not specified"}
                    </p>
                  </div>
                  <div className="grid grid-cols-3 gap-6">
                    <div className="text-center">
                      <p className="text-sm text-gray-600">{t("Total Lots")}</p>
                      <p className="text-3xl font-bold text-[#013E01]">
                        {entrepotsLots.length}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-600">
                        {t("Quantité Totale")}
                      </p>
                      <p className="text-3xl font-bold text-green-600">
                        {totalQty}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-600">{t("Actifs")}</p>
                      <p className="text-3xl font-bold text-blue-600">
                        {entrepotsLots.filter((l) => l.quantity > 0).length}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Lots for this Entrepot */}
                <div className="overflow-x-auto">
                  {entrepotsLots.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                      {t("Aucun lot dans cet entrepôt")}
                    </div>
                  ) : (
                    <LotsTable
                      lots={entrepotsLots.map((lot) => ({
                        ...lot,
                        productName: getProductName(lot.productId),
                        entrepotName: getEntrepotName(lot.entrepotId),
                      }))}
                      isLoading={false}
                      onTraceability={handleViewTraceability}
                      showEntrepot={false}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* LOTS VIEW */}
      {view === "lots" && (
        <div>
          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <p className="text-sm text-blue-600">{t("Total des lots")}</p>
              <p className="text-2xl font-bold text-blue-900">
                {allLots?.length || 0}
              </p>
            </div>
            <div className="bg-green-50 rounded-lg p-4 border border-green-200">
              <p className="text-sm text-green-600">{t("Lots actifs")}</p>
              <p className="text-2xl font-bold text-green-900">
                {allLots?.filter((l) => l.quantity > 0).length || 0}
              </p>
            </div>
            <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
              <p className="text-sm text-purple-600">{t("Lots épuisés")}</p>
              <p className="text-2xl font-bold text-purple-900">
                {allLots?.filter((l) => l.quantity === 0).length || 0}
              </p>
            </div>
            <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
              <p className="text-sm text-orange-600">{t("Qualité OK")}</p>
              <p className="text-2xl font-bold text-orange-900">
                {allLots?.filter(
                  (l) => l.qualityStatus.toUpperCase() === "GOOD",
                ).length || 0}
              </p>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-lg border p-6 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Filter className="w-5 h-5" />
              <h2 className="text-lg font-semibold">{t("Filtres")}</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Search by Lot ID */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  {t("Rechercher par N° Lot")}
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="LOT_..."
                    value={searchLotId}
                    onChange={(e) => setSearchLotId(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#013E01]"
                  />
                </div>
              </div>

              {/* Filter by Entrepot */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  {t("Entrepôt")}
                </label>
                <select
                  value={filterEntrepot}
                  onChange={(e) => setFilterEntrepot(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#013E01]">
                  <option value="">{t("Tous")}</option>
                  {entrepots?.data?.map((e: any) => (
                    <option key={e._id} value={e._id}>
                      {e.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Filter by Product */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  {t("Produit")}
                </label>
                <select
                  value={filterProduct}
                  onChange={(e) => setFilterProduct(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#013E01]">
                  <option value="">{t("Tous")}</option>
                  {products?.data?.map((p: any) => (
                    <option key={p._id} value={p._id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Filter by Quality */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  {t("Qualité")}
                </label>
                <select
                  value={filterQuality}
                  onChange={(e) => setFilterQuality(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#013E01]">
                  <option value="">{t("Tous")}</option>
                  <option value="GOOD">{t("Bon")} ✅</option>
                  <option value="DAMAGED">{t("Endommagé")} ❌</option>
                  <option value="PARTIAL">{t("Partiel")} ⚠️</option>
                </select>
              </div>

              {/* Filter by Source Type */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  {t("Source")}
                </label>
                <select
                  value={filterSourceType}
                  onChange={(e) => setFilterSourceType(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#013E01]">
                  <option value="">{t("Tous")}</option>
                  <option value="RECEPTION">{t("Réception")}</option>
                  <option value="TRANSFER">{t("Transfert")}</option>
                  <option value="RETURN">{t("Retour")}</option>
                  <option value="MIGRATION">{t("Migration")}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Results */}
          <LotTable lots={filteredLots} isLoading={lotsLoading} />
        </div>
      )}

      {/* Traceability Modal */}
      {showTraceability && selectedLot && traceabilityData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-[#f2f7f2] p-6 border-b flex justify-between items-center">
              <h2 className="text-xl font-bold">
                {t("Traçabilité")} - {selectedLot.lotId}
              </h2>
              <button
                onClick={() => setShowTraceability(false)}
                className="text-gray-500 hover:text-gray-700 font-bold text-2xl">
                ×
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Origin */}
              <div>
                <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                  📦 {t("Origine")}
                </h3>
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-600">{t("Type")}</p>
                      <p className="font-semibold">
                        {traceabilityData.source?.sourceType || "N/A"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600">
                        {t("Date de réception")}
                      </p>
                      <p className="font-semibold">
                        {traceabilityData.source?.sourceDetails?.receptionDate
                          ? format(
                              new Date(
                                traceabilityData.source.sourceDetails
                                  .receptionDate,
                              ),
                              "dd/MM/yyyy",
                            )
                          : "N/A"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Summary */}
              <div>
                <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                  📊 {t("Résumé")}
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <p className="text-xs text-green-600">
                      {t("Quantité créée")}
                    </p>
                    <p className="text-2xl font-bold text-green-900">
                      {traceabilityData.summary?.totalQuantityCreated || 0}
                    </p>
                  </div>
                  <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                    <p className="text-xs text-orange-600">
                      {t("Quantité vendue")}
                    </p>
                    <p className="text-2xl font-bold text-orange-900">
                      {traceabilityData.summary?.totalQuantitySold || 0}
                    </p>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                    <p className="text-xs text-purple-600">{t("Restant")}</p>
                    <p className="text-2xl font-bold text-purple-900">
                      {traceabilityData.summary?.currentRemaining || 0}
                    </p>
                  </div>
                </div>
              </div>

              {/* Sales */}
              {traceabilityData.sales && traceabilityData.sales.length > 0 && (
                <div>
                  <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                    💰 {t("Ventes")}
                  </h3>
                  <div className="space-y-3">
                    {traceabilityData.sales.map((sale: any, idx: number) => (
                      <div
                        key={idx}
                        className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs text-gray-600">
                              {t("N° Facture")}
                            </p>
                            <p className="font-semibold">
                              {sale.invoiceNumber || "N/A"}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-600">
                              {t("Date de vente")}
                            </p>
                            <p className="font-semibold">
                              {sale.soldAt
                                ? format(new Date(sale.soldAt), "dd/MM/yyyy")
                                : "N/A"}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-600">
                              {t("Quantité de ce lot")}
                            </p>
                            <p className="font-semibold">
                              {sale.quantityFromThisLot || 0}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-600">
                              {t("Montant total")}
                            </p>
                            <p className="font-semibold">
                              {sale.totalAmount || 0}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("Gestion des Lots"),
})(LotsManagement);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

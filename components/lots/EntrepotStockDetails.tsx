import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Eye, X, MapPin } from "lucide-react";
import { LotsTable } from "@/components/lots/LotsTable";
import { IAvailableLot } from "@/lib/api/hooks/useLots";

interface EntrepotStockDetailsProps {
  entrepot: {
    _id: string;
    name: string;
    location?: string;
  };
  lots: IAvailableLot[];
  productNames: Record<string, string>;
  onTraceability?: (lot: IAvailableLot) => void;
  isLoading?: boolean;
}

export const EntrepotStockDetails: React.FC<EntrepotStockDetailsProps> = ({
  entrepot,
  lots,
  productNames,
  onTraceability,
  isLoading = false,
}) => {
  const { t } = useTranslation();
  const [showDetails, setShowDetails] = useState(false);

  const totalQty = lots.reduce((sum, lot) => sum + lot.quantity, 0);
  const activeLots = lots.filter((l) => l.quantity > 0).length;
  const damagedLots = lots.filter(
    (l) => l.qualityStatus.toUpperCase() === "DAMAGED",
  ).length;
  const goodQualityLots = lots.filter(
    (l) => l.qualityStatus.toUpperCase() === "GOOD",
  ).length;

  const enrichedLots = lots.map((lot) => ({
    ...lot,
    productName: productNames[lot.productId] || "N/A",
    entrepotName: entrepot.name,
  }));

  return (
    <>
      <div className="bg-white rounded-lg border-2 border-[#013E01] overflow-hidden">
        {/* Header */}
        <div className="bg-[#f2f7f2] p-6 border-b-2 border-[#013E01]">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-2xl font-bold text-[#013E01] flex items-center gap-2">
                <MapPin className="w-6 h-6" />
                {entrepot.name}
              </h2>
              {entrepot.location && (
                <p className="text-sm text-gray-600 mt-1">
                  📍 {entrepot.location}
                </p>
              )}
            </div>
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="flex items-center gap-2 px-4 py-2 bg-[#013E01] text-white rounded-lg hover:bg-[#0a5a0a] transition">
              <Eye className="w-4 h-4" />
              {showDetails ? t("Masquer") : t("Afficher")} {t("Détails")}
            </button>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-white rounded-lg p-3 border border-gray-200">
              <p className="text-xs text-gray-600">{t("Total Lots")}</p>
              <p className="text-2xl font-bold text-[#013E01]">{lots.length}</p>
            </div>
            <div className="bg-white rounded-lg p-3 border border-green-200">
              <p className="text-xs text-green-600">{t("Quantité Totale")}</p>
              <p className="text-2xl font-bold text-green-600">{totalQty}</p>
            </div>
            <div className="bg-white rounded-lg p-3 border border-blue-200">
              <p className="text-xs text-blue-600">{t("Lots Actifs")}</p>
              <p className="text-2xl font-bold text-blue-600">{activeLots}</p>
            </div>
            <div className="bg-white rounded-lg p-3 border border-yellow-200">
              <p className="text-xs text-yellow-600">{t("Qualité OK")}</p>
              <p className="text-2xl font-bold text-yellow-600">
                {goodQualityLots}
              </p>
            </div>
            <div className="bg-white rounded-lg p-3 border border-red-200">
              <p className="text-xs text-red-600">{t("Endommagés")}</p>
              <p className="text-2xl font-bold text-red-600">{damagedLots}</p>
            </div>
          </div>
        </div>

        {/* Details Table - Collapsible */}
        {showDetails && (
          <div className="p-6">
            {lots.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {t("Aucun lot dans cet entrepôt")}
              </div>
            ) : (
              <LotsTable
                lots={enrichedLots}
                isLoading={isLoading}
                onTraceability={onTraceability}
                showEntrepot={false}
              />
            )}
          </div>
        )}
      </div>

      {/* Traceability Modal */}
      {showDetails && onTraceability && (
        <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-700">
            💡{" "}
            {t(
              "Cliquez sur 'Tracer' pour voir la traçabilité complète d'un lot",
            )}
          </p>
        </div>
      )}
    </>
  );
};

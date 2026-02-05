import { useAvailableLots, IAvailableLot } from "@/lib/api/hooks/useLots";
import { format } from "date-fns";
import { useTranslation } from "react-i18next";
import { Skeleton } from "../ui/skeleton";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

interface AvailableLotsProps {
  productId?: string;
  entrepotId?: string;
  onSelectLot?: (lot: IAvailableLot) => void;
  selectedLots?: string[];
}

/**
 * Component to display available lots for a product in a warehouse
 * Shows lot information including origin date, quality, and expiration
 */
export function AvailableLots({
  productId,
  entrepotId,
  onSelectLot,
  selectedLots = [],
}: AvailableLotsProps) {
  const { t } = useTranslation();
  const { data: lots, isLoading } = useAvailableLots(
    productId,
    entrepotId,
    !!productId && !!entrepotId,
  );
  const [expanded, setExpanded] = useState(false);

  if (!productId || !entrepotId) {
    return (
      <div className="text-sm text-gray-500">
        {t("Sélectionner un produit et un entrepôt")}
      </div>
    );
  }

  if (isLoading) {
    return <Skeleton className="h-20 w-full" />;
  }

  if (!lots || lots.length === 0) {
    return (
      <div className="text-sm text-red-500 p-3 bg-red-50 rounded-md">
        {t("Aucun stock disponible pour ce produit")}
      </div>
    );
  }

  const getQualityColor = (status: string) => {
    switch (status) {
      case "good":
      case "GOOD":
        return "bg-green-100 text-green-800";
      case "damaged":
      case "DAMAGED":
        return "bg-red-100 text-red-800";
      case "partial":
      case "PARTIAL":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getSourceTypeLabel = (sourceType: string) => {
    const labels: Record<string, string> = {
      RECEPTION: "Réception",
      TRANSFER: "Transfert",
      RETURN: "Retour",
    };
    return labels[sourceType] || sourceType;
  };

  const totalAvailable = lots.reduce((sum, lot) => sum + lot.quantity, 0);

  return (
    <div className="border rounded-lg overflow-hidden">
      {/* Summary */}
      <div
        className="bg-[#f2f7f2] p-4 cursor-pointer flex items-center justify-between"
        onClick={() => setExpanded(!expanded)}>
        <div>
          <h3 className="font-semibold text-[#013E01]">
            {t("Lots disponibles")}
          </h3>
          <p className="text-sm text-gray-600">
            {lots.length} lot(s) • Total: {totalAvailable} unité(s)
          </p>
        </div>
        <ChevronDown
          className={`w-5 h-5 transition-transform ${expanded ? "rotate-180" : ""}`}
        />
      </div>

      {/* Expanded content */}
      {expanded && (
        <div className="divide-y">
          {lots.map((lot) => (
            <div
              key={lot._id}
              className="p-4 hover:bg-gray-50 transition-colors">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                {/* Lot ID */}
                <div>
                  <p className="text-xs text-gray-500">{t("N° Lot")}</p>
                  <p className="font-mono font-semibold text-sm">{lot.lotId}</p>
                </div>

                {/* Quantity */}
                <div>
                  <p className="text-xs text-gray-500">{t("Quantité")}</p>
                  <p className="font-semibold text-sm">{lot.quantity}</p>
                </div>

                {/* Entry Date */}
                <div>
                  <p className="text-xs text-gray-500">{t("Date d'entrée")}</p>
                  <p className="text-sm">
                    {format(new Date(lot.enteredAt), "dd/MM/yyyy")}
                  </p>
                </div>

                {/* Quality */}
                <div>
                  <p className="text-xs text-gray-500">{t("Qualité")}</p>
                  <span
                    className={`inline-block px-2 py-1 rounded text-xs font-medium ${getQualityColor(
                      lot.qualityStatus,
                    )}`}>
                    {lot.qualityStatus}
                  </span>
                </div>

                {/* Source Type */}
                <div>
                  <p className="text-xs text-gray-500">{t("Source")}</p>
                  <p className="text-sm">
                    {getSourceTypeLabel(lot.sourceType)}
                  </p>
                </div>

                {/* Expiration Date */}
                {lot.expirationDate && (
                  <div>
                    <p className="text-xs text-gray-500">
                      {t("Date d'expiration")}
                    </p>
                    <p className="text-sm">
                      {format(new Date(lot.expirationDate), "dd/MM/yyyy")}
                    </p>
                  </div>
                )}
              </div>

              {/* Info message for FIFO */}
              {lots.indexOf(lot) === 0 && (
                <div className="text-xs text-blue-600 bg-blue-50 p-2 rounded">
                  📌 Ce lot sera alloué en premier (FIFO)
                </div>
              )}

              {/* Select button if callback provided */}
              {onSelectLot && (
                <button
                  onClick={() => onSelectLot(lot)}
                  className="mt-3 text-xs px-3 py-1 rounded border border-[#013E01] text-[#013E01] hover:bg-[#f2f7f2] transition-colors">
                  {selectedLots.includes(lot._id)
                    ? t("Sélectionné")
                    : t("Sélectionner")}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

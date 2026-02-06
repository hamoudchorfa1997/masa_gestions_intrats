import React from "react";
import { useTranslation } from "react-i18next";
import { useFIFOLots } from "@/lib/api/hooks/useInventory";
import { format } from "date-fns";
import { X } from "lucide-react";

interface FIFOLotsModalProps {
  isOpen: boolean;
  onClose: () => void;
  entrepotId?: string;
  productId?: string;
}

const FIFOLotsModal: React.FC<FIFOLotsModalProps> = ({
  isOpen,
  onClose,
  entrepotId,
  productId,
}) => {
  const { t } = useTranslation();
  const { data: lotsData, isLoading } = useFIFOLots(
    entrepotId || "",
    productId || "",
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b">
          <div>
            <h2 className="text-xl font-bold">{t("inventory.fifo_lots")}</h2>
            <p className="text-sm text-gray-600 mt-1">
              {t("inventory.fifo_method")}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">{t("inventory.loading")}</p>
            </div>
          ) : lotsData?.lots && lotsData.lots.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t("inventory.lot_id")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t("inventory.quantity")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t("inventory.entered_at")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t("inventory.expiration_date")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t("inventory.source_type")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t("inventory.quality_status")}
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {lotsData.lots.map((lot: any, index: number) => (
                    <tr
                      key={lot.lotId}
                      className={index === 0 ? "bg-blue-50" : ""}
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {lot.lotId}
                        {index === 0 && (
                          <span className="ml-2 text-xs text-blue-600 font-semibold">
                            (FIFO)
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {lot.quantity.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {format(new Date(lot.enteredAt), "dd/MM/yyyy HH:mm")}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {lot.expirationDate
                          ? format(new Date(lot.expirationDate), "dd/MM/yyyy")
                          : "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {lot.sourceType}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {lot.qualityStatus || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-4 p-4 bg-blue-50 rounded border border-blue-200">
                <p className="text-sm text-blue-800">
                  <strong>{t("inventory.fifo_method")}:</strong> Les lots sont
                  triés par date d'entrée (le plus ancien en premier). Le
                  premier lot sera utilisé en premier lors des ventes.
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">{t("inventory.no_lots_found")}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-4 p-6 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
          >
            {t("common.cancel")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FIFOLotsModal;

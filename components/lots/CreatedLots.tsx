import { format } from "date-fns";
import { useTranslation } from "react-i18next";

interface CreatedLot {
  lotId: string;
  productId: string;
  quantity: number;
  createdAt?: string;
}

interface CreatedLotsProps {
  lots: CreatedLot[];
  products?: any[];
}

/**
 * Component to display lots created from a reception
 * Shows lot IDs, quantities, and linked products
 */
export function CreatedLots({ lots, products = [] }: CreatedLotsProps) {
  const { t } = useTranslation();

  if (!lots || lots.length === 0) {
    return (
      <div className="text-sm text-gray-500 p-4 text-center">
        {t("Aucun lot créé")}
      </div>
    );
  }

  const getProductName = (productId: string) => {
    const product = products.find((p) => p._id === productId);
    return product?.name || "N/A";
  };

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-900 font-medium">
          ℹ️ {lots.length} lot(s) ont été créé(s) lors de cette réception
        </p>
        <p className="text-xs text-blue-700 mt-2">
          Ces lots peuvent maintenant être utilisés pour les transferts et les
          ventes
        </p>
      </div>

      {/* Lots Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 border border-gray-200 rounded-lg">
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
                {t("Créé le")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {lots.map((lot, index) => (
              <tr key={index} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <code className="bg-gray-100 px-3 py-1 rounded text-xs font-mono text-gray-900">
                    {lot.lotId}
                  </code>
                </td>
                <td className="px-6 py-4 text-sm">
                  {getProductName(lot.productId)}
                </td>
                <td className="px-6 py-4 text-center text-sm font-medium">
                  {lot.quantity}
                </td>
                <td className="px-6 py-4 text-center text-sm text-gray-600">
                  {lot.createdAt
                    ? format(new Date(lot.createdAt), "dd/MM/yyyy HH:mm")
                    : "N/A"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Copy instruction */}
      <div className="text-xs text-gray-600 italic">
        💡 Vous pouvez utiliser ces identifiants de lot pour tracer les produits
        à travers les transferts et les ventes
      </div>
    </div>
  );
}

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import apiClient from "@/lib/api/client";

interface BeneficiaireDetailsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  beneficiaire: any;
  campaignId?: string;
}

export function BeneficiaireDetailsModal({
  open,
  onOpenChange,
  beneficiaire,
  campaignId,
}: BeneficiaireDetailsModalProps) {
  const [sales, setSales] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (open && beneficiaire && campaignId) {
      fetchBeneficiaireSales();
    }
  }, [open, beneficiaire, campaignId]);

  const fetchBeneficiaireSales = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/sales?campaignId=${campaignId}`);
      
      // Filter sales for this specific beneficiary
      const beneficiaireSales = response.data.data.filter((sale: any) => {
        const benef = sale.autorisationAchatId?.beneficiaireId;
        return benef?._id === beneficiaire.beneficiaireId?._id;
      });
      
      setSales(beneficiaireSales);
    } catch (error) {
      console.error("Error fetching sales:", error);
      setSales([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateProductStats = (productId: string, allocatedQty: number) => {
    // Calculate total consumed quantity from sales
    let consumedQty = 0;
    
    sales.forEach((sale: any) => {
      const soldProducts = Array.isArray(sale.soldProducts) 
        ? sale.soldProducts 
        : [sale.soldProducts];
      
      soldProducts.forEach((item: any) => {
        if (item?.productId?._id === productId) {
          consumedQty += item.quantity || 0;
        }
      });
    });

    const remainingQty = Math.max(0, allocatedQty - consumedQty);
    const percentage = allocatedQty > 0 ? (consumedQty / allocatedQty) * 100 : 0;

    return {
      consumedQty,
      remainingQty,
      percentage: Math.min(100, percentage), // Cap at 100%
    };
  };

  if (!beneficiaire || !open || !mounted) return null;

  // Color per product (blue for first, red for second)
  const getProductColorClass = (index: number) => {
    if (index === 0) {
      return {
        bg: "bg-blue-600",
        text: "text-blue-600",
        border: "border-blue-600",
        light: "bg-blue-100",
      };
    }

    return {
      bg: "bg-red-600",
      text: "text-red-600",
      border: "border-red-600",
      light: "bg-red-100",
    };
  };

  return createPortal(
    <div
      className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-[9999] p-4"
      onClick={() => onOpenChange(false)}
    >
      <div
        className="bg-white rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto p-10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <div className="flex justify-end mb-4">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {/* Modal Title */}
        <h2 className="text-[#1a4d2e] text-xl font-bold mb-8">
          Détail de l'allocation des quantités de produits –{" "}
          {beneficiaire.beneficiaireId?.nameFr || "N/A"}
        </h2>

        {/* Table Header */}
        <div className="grid grid-cols-4 text-slate-400 text-sm mb-4 px-2">
          <div>Produit</div>
          <div>Quantité allouée</div>
          <div>Consommé / Restant</div>
          <div>Progression</div>
        </div>

        {/* Product Rows */}
        <div className="space-y-4">
          {beneficiaire.productsAllocated?.length > 0 ? (
            beneficiaire.productsAllocated.map(
              (product: any, index: number) => {
                const colors = getProductColorClass(index);
                const stats = calculateProductStats(
                  product.productId?._id,
                  product.quantity
                );

                return (
                  <div
                    key={index}
                    className="grid grid-cols-4 items-center px-2 py-4 border-b border-slate-100 last:border-0"
                  >
                    {/* Product Name */}
                    <div className="text-slate-700 font-medium">
                      {product.productId?.name || "N/A"}
                      <div className="text-xs text-slate-400 mt-1">
                        {product.productId?.unit || "N/A"}
                      </div>
                    </div>

                    {/* Quantity Allocated */}
                    <div className={`text-lg font-semibold ${colors.text}`}>
                      {product.quantity || 0}
                    </div>

                    {/* Consumed / Remaining */}
                    <div className="space-y-1">
                      <div className="text-sm">
                        <span className="text-red-600 font-medium">
                          {stats.consumedQty}
                        </span>
                        <span className="text-slate-400 mx-1">/</span>
                        <span className="text-green-600 font-medium">
                          {stats.remainingQty}
                        </span>
                        <span className="text-slate-400 text-xs ml-1">
                          {product.productId?.unit || ""}
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${colors.bg} transition-all duration-300`}
                            style={{ width: `${stats.percentage}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-slate-600 min-w-[45px]">
                          {stats.percentage.toFixed(1)}%
                        </span>
                      </div>
                      {stats.percentage >= 100 && (
                        <div className="text-xs text-red-600 font-medium">
                          ⚠️ Quota épuisé
                        </div>
                      )}
                    </div>
                  </div>
                );
              },
            )
          ) : (
            <div className="text-center py-8 text-slate-500">
              Aucun produit alloué
            </div>
          )}
        </div>

        {/* Beneficiary Info */}
        <div className="mt-6 pt-6 border-t border-slate-200">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-slate-500">NNI:</span>{" "}
              <span className="font-medium">
                {beneficiaire.beneficiaireId?.nni || "N/A"}
              </span>
            </div>
            <div>
              <span className="text-slate-500">Téléphone:</span>{" "}
              <span className="font-medium">
                {beneficiaire.telephone ||
                  beneficiaire.beneficiaireId?.phoneNumber ||
                  "N/A"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

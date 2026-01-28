import React from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";

interface BeneficiaireDetailsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  beneficiaire: any;
}

export function BeneficiaireDetailsModal({
  open,
  onOpenChange,
  beneficiaire,
}: BeneficiaireDetailsModalProps) {
  if (!beneficiaire) return null;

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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="
          max-w-6xl
          w-full
          p-10
          rounded-xl
          border-none
          shadow-2xl
        "
      >
        {/* Modal Title */}
        <h2 className="text-[#1a4d2e] text-xl font-bold mb-8">
          Détail de l'allocation des quantités de produits –{" "}
          {beneficiaire.beneficiaireId?.nameFr || "Ali Mohammed"}
        </h2>

        {/* Table Header */}
        <div className="grid grid-cols-4 text-slate-400 text-sm mb-4 px-2">
          <div>Produit</div>
          <div>Quantité prise</div>
          <div className="col-span-2">Quantité restante</div>
        </div>

        {/* Product Rows */}
        <div className="space-y-6">
          {beneficiaire.productsAllocated?.map(
            (product: any, index: number) => {
              const percentage = product.percentage ?? 50;
              const colors = getProductColorClass(index);

              return (
                <div
                  key={index}
                  className="grid grid-cols-4 items-center px-2 py-3 border-b border-slate-100 last:border-0"
                >
                  {/* Product Name */}
                  <div className="text-slate-700 font-medium">
                    {product.productId?.name || "DAP"}
                  </div>

                  {/* Quantity Taken */}
                  <div className="text-slate-600">
                    {product.quantityPrise || "76"}{" "}
                    {product.productId?.unit || "Kg"}
                  </div>

                  {/* Remaining + Progress */}
                  <div className="col-span-2 flex items-center gap-4">
                    <span className="text-slate-600 min-w-[70px]">
                      {product.quantityRestante || "156"}{" "}
                      {product.productId?.unit || "Kg"}
                    </span>

                    {/* Progress Bar */}
                    <div className="relative flex-1 h-2.5 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className={`absolute top-0 left-0 h-full ${colors.bg} transition-all duration-300`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                    {/* Percentage Badge */}
                    <div
                      className={`px-3 py-1 rounded-full border-2 ${colors.border} ${colors.text} text-sm font-bold min-w-[60px] text-center bg-white`}
                    >
                      {percentage}%
                    </div>
                  </div>
                </div>
              );
            },
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

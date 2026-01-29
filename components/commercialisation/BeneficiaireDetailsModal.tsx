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
          {beneficiaire.beneficiaireId?.nameFr || "N/A"}
        </h2>

        {/* Table Header */}
        <div className="grid grid-cols-3 text-slate-400 text-sm mb-4 px-2">
          <div>Produit</div>
          <div>Quantité allouée</div>
          <div>Unité</div>
        </div>

        {/* Product Rows */}
        <div className="space-y-4">
          {beneficiaire.productsAllocated?.length > 0 ? (
            beneficiaire.productsAllocated.map(
              (product: any, index: number) => {
                const colors = getProductColorClass(index);

                return (
                  <div
                    key={index}
                    className="grid grid-cols-3 items-center px-2 py-3 border-b border-slate-100 last:border-0"
                  >
                    {/* Product Name */}
                    <div className="text-slate-700 font-medium">
                      {product.productId?.name || "N/A"}
                    </div>

                    {/* Quantity Allocated */}
                    <div className={`text-lg font-semibold ${colors.text}`}>
                      {product.quantity || 0}
                    </div>

                    {/* Unit */}
                    <div className="text-slate-600">
                      {product.productId?.unit || "N/A"}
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
      </DialogContent>
    </Dialog>
  );
}

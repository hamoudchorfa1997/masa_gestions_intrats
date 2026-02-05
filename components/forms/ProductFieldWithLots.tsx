import { useProducts } from "@/lib/api/hooks/useProduct";
import { Controller, useWatch, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Skeleton } from "../ui/skeleton";
import { ExtraColumn } from "./types";
import { LotAllocationField } from "./LotAllocationField";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

interface ProductFieldWithLotsProps {
  control: any;
  register: any;
  extraColumns?: ExtraColumn[];
  sourceEntrepotId?: string;
}

export function ProductFieldWithLots({
  control,
  register,
  extraColumns = [],
  sourceEntrepotId = "",
}: ProductFieldWithLotsProps) {
  const { t } = useTranslation();
  const { data: products, isLoading } = useProducts();
  const [expandedProducts, setExpandedProducts] = useState<Set<string>>(
    new Set(),
  );

  const selectedProducts = useWatch({
    control,
    name: "products",
    defaultValue: [],
  });

  const toggleExpanded = (productId: string) => {
    const newExpanded = new Set(expandedProducts);
    if (newExpanded.has(productId)) {
      newExpanded.delete(productId);
    } else {
      newExpanded.add(productId);
    }
    setExpandedProducts(newExpanded);
  };

  if (isLoading) return <Skeleton className="h-40 w-full" />;
  if (!products)
    return <p className="text-sm text-gray-500">{t("common.no_data")}</p>;

  // Calcul dynamique du nombre de colonnes (Produit + Quantité + Colonnes extra)
  const gridColsCount = 2 + extraColumns.length;

  return (
    <div className="space-y-3">
      {/* HEADER DYNAMIQUE */}
      <div
        className="grid bg-[#f2f7f2] px-4 py-2 rounded-md gap-4"
        style={{
          gridTemplateColumns: `repeat(${gridColsCount}, minmax(0, 1fr))`,
        }}>
        <span className="font-bold text-[#013E01]">
          {t("approvisionnement.product")}
        </span>
        <span className="font-bold text-[#013E01] text-center">
          {t("approvisionnement.quantity")}
        </span>

        {extraColumns.map((col, i) => (
          <span key={i} className="font-bold text-[#013E01] text-center">
            {col.header}
          </span>
        ))}
      </div>

      {/* LISTE PRODUITS */}
      {products.data.map((p: any, index: number) => {
        const isSelected = selectedProducts?.[index]?.selected;
        const isExpanded = expandedProducts.has(p._id);
        const quantity = selectedProducts?.[index]?.quantity || 0;

        return (
          <div key={p._id}>
            {/* Main row */}
            <div
              className="grid items-center gap-4 border-b py-3 px-2 transition-colors hover:bg-gray-50/50"
              style={{
                gridTemplateColumns: `repeat(${gridColsCount}, minmax(0, 1fr))`,
              }}>
              {/* Colonne 1 : Produit */}
              <div className="flex items-center gap-3">
                <input
                  type="hidden"
                  {...register(`products.${index}.productId`)}
                  value={p._id}
                />
                <Controller
                  name={`products.${index}.selected`}
                  control={control}
                  render={({ field }) => (
                    <input
                      type="checkbox"
                      checked={field.value || false}
                      onChange={(e) => field.onChange(e.target.checked)}
                      className="w-5 h-5 accent-[#335D03] cursor-pointer"
                    />
                  )}
                />
                <span
                  className={`text-sm ${isSelected ? "font-semibold text-gray-900" : "text-gray-400"}`}>
                  {p.name}
                </span>
              </div>

              {/* Colonne 2 : Quantité (Par défaut) */}
              <div className="flex justify-center">
                <div
                  className={`flex items-center w-full max-w-[140px] border rounded-md transition-all ${isSelected ? "border-gray-300 bg-white" : "border-gray-200 bg-gray-50"}`}>
                  <Controller
                    name={`products.${index}.quantity`}
                    control={control}
                    defaultValue={0}
                    render={({ field }) => (
                      <input
                        type="number"
                        min="1"
                        disabled={!isSelected}
                        {...field}
                        onChange={(e) => {
                          const value =
                            e.target.value === "" ? 0 : Number(e.target.value);
                          // Ensure value is at least 1 if selected
                          field.onChange(isSelected && value < 1 ? 1 : value);
                        }}
                        className="w-full pl-3 py-1.5 text-right bg-transparent outline-none disabled:text-gray-400"
                        placeholder={isSelected ? "Qté" : ""}
                      />
                    )}
                  />
                  <span
                    className={`pr-3 pl-1 text-sm ${isSelected ? "text-gray-600" : "text-gray-400"}`}>
                    {p.unit}
                  </span>
                </div>
              </div>

              {/* COLONNES SUPPLÉMENTAIRES */}
              {extraColumns.map((col, colIdx) => (
                <div key={colIdx} className="flex justify-center">
                  <div
                    className={`flex items-center w-full max-w-[140px] border rounded-md transition-all ${isSelected ? "border-gray-300 bg-white" : "border-gray-200 bg-gray-50"}`}>
                    <Controller
                      name={`products.${index}.${col.name}`}
                      control={control}
                      defaultValue=""
                      render={({ field }) => (
                        <input
                          {...field}
                          disabled={!isSelected}
                          className="w-full px-3 py-1.5 text-right bg-transparent outline-none disabled:text-gray-400"
                        />
                      )}
                    />
                    {col.hasUnit && (
                      <span
                        className={`pr-3 pl-1 text-sm ${isSelected ? "text-gray-600" : "text-gray-400"}`}>
                        {p.unit}
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {/* Expand/Collapse lot button */}
              {isSelected && sourceEntrepotId && (
                <button
                  type="button"
                  onClick={() => toggleExpanded(p._id)}
                  className="flex justify-end pr-2">
                  <ChevronDown
                    size={20}
                    className={`text-gray-400 transition-transform ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                  />
                </button>
              )}
            </div>

            {/* Lot allocation row */}
            {isSelected && sourceEntrepotId && isExpanded && quantity > 0 && (
              <div className="px-4 py-3 bg-gray-50 border-b">
                <Controller
                  name={`products.${index}.allocatedFromLots`}
                  control={control}
                  defaultValue={[]}
                  render={({ field }) => (
                    <LotAllocationField
                      productId={p._id}
                      entrepotId={sourceEntrepotId}
                      quantity={quantity}
                      onAllocate={field.onChange}
                      disabled={false}
                    />
                  )}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

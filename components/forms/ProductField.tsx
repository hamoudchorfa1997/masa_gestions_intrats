import { useProducts } from "@/lib/api/hooks/useProduct";
import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Skeleton } from "../ui/skeleton";

export function ProductField({ control, register }: any) {
  const { t } = useTranslation();

  const { data: products, isLoading } = useProducts();

  const selectedProducts = useWatch({
    control,
    name: "products",
    defaultValue: [],
  });

  if (isLoading) {
    return <Skeleton className="h-40 w-full" />;
  }

  if (!products) {
    return <p className="text-sm text-gray-500">{t("common.no_data")}</p>;
  }

  return (
    <div className="space-y-3">
      {/* HEADER */}
      <div className="grid grid-cols-3 bg-[#f2f7f2] px-4 py-2 rounded-md">
        <span className="font-bold text-[#013E01]">
          {t("approvisionnement.product")}
        </span>
        <span className="font-bold text-[#013E01] text-center">
          {t("approvisionnement.quantity")}
        </span>
        <span className="font-bold text-[#013E01] text-center">
          {t("approvisionnement.unit")}
        </span>
      </div>

      {/* LISTE PRODUITS */}
      {products.data.map((p: any, index: number) => {
        const isSelected = selectedProducts?.[index]?.selected;

        return (
          <div
            key={p._id}
            className="grid grid-cols-3 items-center gap-3 border-b py-2"
          >
            {/* Produit */}
            <div className="flex items-center gap-3">
              <input
                type="hidden"
                value={p._id}
                {...register(`products.${index}.productId`)}
              />

              <input
                type="checkbox"
                {...register(`products.${index}.selected`)}
                className="w-5 h-5 accent-[#335D03]"
              />

              <span className={isSelected ? "font-medium" : "text-gray-400"}>
                {p.name}
              </span>
            </div>

            {/* Quantité */}
            <input
              type="number"
              min={1}
              disabled={!isSelected}
              {...register(`products.${index}.quantity`, {
                valueAsNumber: true,
              })}
              className="w-full max-w-[120px] mx-auto text-right border rounded px-2 py-1"
            />

            {/* Unité */}
            <span className="text-center text-gray-600">{p.unit}</span>
          </div>
        );
      })}
    </div>
  );
}

// import { useProduct, useProducts } from "@/lib/api/hooks/useProduct";
// import { useWatch } from "react-hook-form";
// import { useTranslation } from "react-i18next";

// export function ProductField({ field, control, register }: any) {
//   const isSelected = useWatch({
//     control,
//     name: field.name,
//     defaultValue: false,
//   });
//   const { t } = useTranslation();
//   const products = useProducts();
//   return (
//     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-b border-gray-100 last:border-none">
//       <div
//         className={`grid grid-cols-2 bg-[#f2f7f2] px-6 py-3 border-b rounded-md`}
//       >
//         <span className="font-bold text-[#013E01]">
//           {t("approvisionnement.product")}
//         </span>
//         <span className="font-bold text-[#013E01] text-center">
//           {t("approvisionnement.quantity")}
//         </span>
//       </div>
//       <div className="flex items-center gap-4 min-w-0">
//         <input
//           type="checkbox"
//           {...register(field.name)}
//           className="w-5 h-5 accent-[#335D03]"
//         />
//         <span
//           className={
//             isSelected ? "font-medium truncate" : "text-gray-400 truncate"
//           }
//         >
//           {field.product.label}
//         </span>
//       </div>

//       {/* RIGHT */}
//       <div
//         className={`flex items-center px-3 py-2 bg-gray-50 border rounded-md min-w-0 ${
//           isSelected ? "opacity-100" : "opacity-30"
//         }`}
//       >
//         <input
//           type="number"
//           disabled={!isSelected}
//           {...register(field.product.quantityName, { valueAsNumber: true })}
//           className="bg-transparent text-right w-full font-mono"
//         />
//         <span className="ml-3 text-gray-400 font-bold uppercase">
//           {field.product.unit}
//         </span>
//       </div>
//     </div>
//   );
// }
import React from "react";
import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useProducts } from "@/lib/api/hooks/useProduct";

export function ProductField({ field, control, register }: any) {
  const { t } = useTranslation();

  const res = useProducts();
  const productList = Array.isArray(res) ? res : res?.data ?? [];

  const headerItems: string[] =
    Array.isArray(field.header) && field.header.length > 0
      ? field.header
      : field.header && typeof field.header === "object"
      ? Object.values(field.header)
      : [t("approvisionnement.product"), t("approvisionnement.quantity")];

  const cols = Math.max(1, headerItems.length);

  if (!field.useDb) {
    const isSelected = useWatch({
      control,
      name: field.name,
      defaultValue: false,
    });

    return (
      <div className="flex items-center justify-between py-4 border-b border-gray-100 last:border-none">
        <div className="flex items-center gap-4 w-1/2 min-w-0">
          <input
            type="checkbox"
            {...register(field.name)}
            className="w-5 h-5 accent-[#335D03]"
          />
          <span
            className={
              isSelected ? "font-medium truncate" : "text-gray-400 truncate"
            }
          >
            {field.product?.label ?? field.label}
          </span>
        </div>

        <div
          className={`flex items-center px-3 py-2 bg-gray-50 border rounded-md min-w-0 ${
            isSelected ? "opacity-100" : "opacity-30"
          }`}
        >
          <input
            type="number"
            disabled={!isSelected}
            {...register(field.product?.quantityName, { valueAsNumber: true })}
            className="bg-transparent text-right w-full font-mono"
          />
          <span className="ml-3 text-gray-400 font-bold uppercase">
            {field.product?.unit}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {/* header dynamique */}
      <div
        className="bg-[#f2f7f2] px-4 py-2 rounded-md"
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))`,
        }}
      >
        {headerItems.map((h, idx) => (
          <div
            key={idx}
            className={`font-bold text-[#013E01] ${
              idx === 1 ? "text-center" : ""
            }`}
          >
            {h}
          </div>
        ))}
      </div>

      {/* liste produits */}
      <div className="space-y-2">
        {(!productList ||
          (Array.isArray(productList) && productList.length === 0)) && (
          <div className="p-4 text-sm text-gray-500">
            {" "}
            {t("common.no_data")}
          </div>
        )}

        {productList &&
          Array.isArray(productList) &&
          productList.map((p: any, i: number) => {
            const selectedName = `products.${i}.selected`;
            const productIdName = `products.${i}.productId`;
            const qtyName = `products.${i}.quantity`;

            const isSelected = useWatch({
              control,
              name: selectedName,
              defaultValue: false,
            });

            return (
              <div
                key={p._id ?? p.id ?? i}
                className="py-3 px-3 border-b last:border-none"
                style={{
                  display: "grid",
                  gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))`,
                  alignItems: "center",
                  gap: 12,
                }}
              >
                {/* Col 1 : checkbox + nom */}
                <div className="flex items-center gap-3 min-w-0">
                  <input
                    type="hidden"
                    value={p._id ?? p.id}
                    {...register(productIdName)}
                  />
                  <input
                    type="checkbox"
                    {...register(selectedName)}
                    className="w-5 h-5 accent-[#335D03]"
                  />
                  <span
                    className={
                      isSelected
                        ? "font-medium truncate"
                        : "text-gray-500 truncate"
                    }
                  >
                    {p.name ?? p.label ?? p.title}
                  </span>
                </div>

                {/* Col 2 : quantité */}
                <div className="flex items-center justify-center">
                  <input
                    type="number"
                    disabled={!isSelected}
                    {...register(qtyName, { valueAsNumber: true })}
                    defaultValue={0}
                    min={0}
                    className="w-full max-w-[100px] bg-transparent text-right font-mono border rounded px-2 py-1"
                  />
                </div>

                {/* Col 3 (optionnelle) : unité */}
                {cols >= 3 && (
                  <div className="text-center text-gray-600">
                    {p.unit ?? field.product?.unit ?? ""}
                  </div>
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
}

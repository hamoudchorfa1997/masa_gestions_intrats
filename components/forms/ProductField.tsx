import { useProducts } from "@/lib/api/hooks/useProduct";
import { Controller, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Skeleton } from "../ui/skeleton";
import { useEffect } from "react";

// export function ProductField({ control, register, setValue }: any) {
//   const { t } = useTranslation();

//   const { data: products, isLoading } = useProducts();

//   const selectedProducts = useWatch({
//     control,
//     name: "products",
//     defaultValue: [],
//   });

//   if (isLoading) {
//     return <Skeleton className="h-40 w-full" />;
//   }

//   if (!products) {
//     return <p className="text-sm text-gray-500">{t("common.no_data")}</p>;
//   }

//   return (
//     <div className="space-y-3">
//       {/* HEADER */}
//       <div className="grid grid-cols-3 bg-[#f2f7f2] px-4 py-2 rounded-md">
//         <span className="font-bold text-[#013E01]">
//           {t("approvisionnement.product")}
//         </span>
//         <span className="font-bold text-[#013E01] text-center">
//           {t("approvisionnement.quantity")}
//         </span>
//         <span className="font-bold text-[#013E01] text-center">
//           {t("approvisionnement.unit")}
//         </span>
//       </div>

//       {/* LISTE PRODUITS */}
//       {products.data.map((p: any, index: number) => {
//         const isSelected = selectedProducts?.[index]?.selected;

//         return (
//           <div
//             key={p._id}
//             className="grid grid-cols-3 items-center gap-3 border-b py-2"
//           >
//             {/* Produit */}
//             <div className="flex items-center gap-3">
//               {/* Hidden input for productId */}
//               <Controller
//                 name={`products.${index}.productId`}
//                 control={control}
//                 defaultValue={p._id}
//                 render={({ field }) => <input type="hidden" {...field} />}
//               />

//               {/* Checkbox for selection */}
//               <Controller
//                 name={`products.${index}.selected`}
//                 control={control}
//                 defaultValue={false}
//                 render={({ field }) => (
//                   <input
//                     type="checkbox"
//                     checked={field.value || false}
//                     onChange={(e) => field.onChange(e.target.checked)}
//                     className="w-5 h-5 accent-[#335D03]"
//                   />
//                 )}
//               />

//               <span className={isSelected ? "font-medium" : "text-gray-400"}>
//                 {p.name}
//               </span>
//             </div>

//             {/* Quantité */}
//             <Controller
//               name={`products.${index}.quantity`}
//               control={control}
//               // defaultValue={0}
//               render={({ field }) => (
//                 <input
//                   type="number"
//                   min={0}
//                   disabled={!isSelected}
//                   value={field.value || ""}
//                   onChange={(e) => {
//                     const val =
//                       e.target.value === "" ? 0 : Number(e.target.value);
//                     field.onChange(val);
//                   }}
//                   className="w-full max-w-[120px] mx-auto text-right border rounded px-2 py-1 disabled:bg-gray-100 disabled:text-gray-400"
//                 />
//               )}
//             />

//             {/* Unité */}
//             <span className="text-center text-gray-600">{p.unit}</span>
//           </div>
//         );
//       })}
//     </div>
//   );
// }
// ... (imports restants identiques)

export function ProductField({ control, register, setValue }: any) {
  const { t } = useTranslation();
  const { data: products, isLoading } = useProducts();

  // Watch pour surveiller les changements en temps réel
  const selectedProducts = useWatch({
    control,
    name: "products",
    defaultValue: [],
  });

  if (isLoading) return <Skeleton className="h-40 w-full" />;
  if (!products)
    return <p className="text-sm text-gray-500">{t("common.no_data")}</p>;

  return (
    <div className="space-y-3">
      {/* ... (Header inchangé) ... */}

      {products.data.map((p: any, index: number) => {
        const isSelected = selectedProducts?.[index]?.selected;

        return (
          <div
            key={p._id}
            className="grid grid-cols-3 items-center gap-3 border-b py-2"
          >
            <div className="flex items-center gap-3">
              {/* Force l'enregistrement de l'ID du produit dès le rendu */}
              <input
                type="hidden"
                {...register(`products.${index}.productId`)}
                value={p._id}
              />

              <Controller
                name={`products.${index}.selected`}
                control={control}
                defaultValue={false}
                render={({ field }) => (
                  <input
                    type="checkbox"
                    checked={field.value || false}
                    onChange={(e) => field.onChange(e.target.checked)}
                    className="w-5 h-5 accent-[#335D03]"
                  />
                )}
              />
              <span className={isSelected ? "font-medium" : "text-gray-400"}>
                {p.name}
              </span>
            </div>

            <Controller
              name={`products.${index}.quantity`}
              control={control}
              defaultValue={0}
              render={({ field }) => (
                <input
                  type="number"
                  min={0}
                  disabled={!isSelected}
                  value={field.value}
                  onChange={(e) => field.onChange(Number(e.target.value))}
                  className="w-full max-w-[120px] mx-auto text-right border rounded px-2 py-1 disabled:bg-gray-100"
                />
              )}
            />
            <span className="text-center text-gray-600">{p.unit}</span>
          </div>
        );
      })}
    </div>
  );
}

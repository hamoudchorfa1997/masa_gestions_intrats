// export const ProductItem = ({
//   name,
//   unit,
//   registerSelected,
//   registerQty,
//   isSelected,
// }: any) => (
//   <div className="flex items-center justify-between py-4 border-b border-gray-100 last:border-none">
//     <div className="flex items-center gap-4 w-1/2">
//       <input
//         type="checkbox"
//         {...registerSelected}
//         className="w-5 h-5 accent-[#335D03] rounded"
//       />
//       <span
//         className={`${isSelected ? "text-black font-medium" : "text-gray-400"}`}
//       >
//         {name}
//       </span>
//     </div>

//     <div
//       className={`flex items-center px-3 py-2 bg-gray-50 border rounded-md transition-opacity ${
//         isSelected ? "opacity-100" : "opacity-30"
//       }`}
//     >
//       <input
//         type="number"
//         disabled={!isSelected}
//         {...registerQty}
//         className="bg-transparent text-right outline-none w-28 font-mono"
//       />
//       <span className="ml-3 text-gray-400 text-sm font-bold uppercase">
//         {unit}
//       </span>
//     </div>
//   </div>
// );
import { useFormContext, useWatch } from "react-hook-form";

type ProductItemProps = {
  name: string;
  unit: string;
  checkboxName: string;
  quantityName: string;
};

export const ProductItem = ({
  name,
  unit,
  checkboxName,
  quantityName,
}: ProductItemProps) => {
  const { register, control } = useFormContext();

  // Observe l’état du checkbox
  const isSelected = useWatch({
    control,
    name: checkboxName,
    defaultValue: false,
  });

  return (
    <div className="flex items-center justify-between py-4 border-b border-gray-100 last:border-none">
      {/* Left */}
      <div className="flex items-center gap-4 w-1/2">
        <input
          type="checkbox"
          {...register(checkboxName)}
          className="w-5 h-5 accent-[#335D03] rounded"
        />

        <span
          className={isSelected ? "text-black font-medium" : "text-gray-400"}
        >
          {name}
        </span>
      </div>

      {/* Right */}
      <div
        className={`flex items-center px-3 py-2 bg-gray-50 border rounded-md transition-opacity ${
          isSelected ? "opacity-100" : "opacity-30"
        }`}
      >
        <input
          type="number"
          disabled={!isSelected}
          {...register(quantityName, {
            valueAsNumber: true,
          })}
          className="bg-transparent text-right outline-none w-28 font-mono"
        />

        <span className="ml-3 text-gray-400 text-sm font-bold uppercase">
          {unit}
        </span>
      </div>
    </div>
  );
};

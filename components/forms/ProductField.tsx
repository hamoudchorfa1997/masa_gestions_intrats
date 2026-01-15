import { useWatch } from "react-hook-form";

export function ProductField({ field, control, register }: any) {
  const isSelected = useWatch({
    control,
    name: field.name,
    defaultValue: false,
  });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-b border-gray-100 last:border-none">
      {/* LEFT */}
      <div className="flex items-center gap-4 min-w-0">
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
          {field.product.label}
        </span>
      </div>

      {/* RIGHT */}
      <div
        className={`flex items-center px-3 py-2 bg-gray-50 border rounded-md min-w-0 ${
          isSelected ? "opacity-100" : "opacity-30"
        }`}
      >
        <input
          type="number"
          disabled={!isSelected}
          {...register(field.product.quantityName, { valueAsNumber: true })}
          className="bg-transparent text-right w-full font-mono"
        />
        <span className="ml-3 text-gray-400 font-bold uppercase">
          {field.product.unit}
        </span>
      </div>
    </div>
  );
}

import { useWatch } from "react-hook-form";

export function ProductField({ field, control, register }: any) {
  const isSelected = useWatch({
    control,
    name: field.name,
    defaultValue: false,
  });

  return (
    <div className="flex items-center justify-between py-4 border-b border-gray-100 last:border-none">
      {/* LEFT */}
      <div className="flex items-center gap-4 w-1/2">
        <input
          type="checkbox"
          {...register(field.name)}
          className="w-5 h-5 accent-[#335D03]"
        />
        <span className={isSelected ? "font-medium" : "text-gray-400"}>
          {field.product?.label}
        </span>
      </div>

      {/* RIGHT */}
      <div
        className={`flex items-center px-3 py-2 bg-gray-50 border rounded-md ${
          isSelected ? "opacity-100" : "opacity-30"
        }`}
      >
        <input
          type="number"
          disabled={!isSelected}
          {...register(field.product?.quantityName, {
            valueAsNumber: true,
          })}
          className="bg-transparent text-right w-24 font-mono"
        />
        <span className="ml-3 text-gray-400 font-bold uppercase">
          {field.product?.unit}
        </span>
      </div>
    </div>
  );
}

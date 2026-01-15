import React from "react";
import { useWatch } from "react-hook-form";

export function CompoundField({ field, control, register }: any) {
  if (field.type !== "compound") return null;

  const numItems = field.items.length;

  return (
    <div className="flex flex-col gap-2 py-3">
      {/* HEADER DYNAMIQUE */}
      {field.header && field.header.length > 0 && (
        <div
          className="grid bg-[#f2f7f2] px-4 py-2 border-b rounded-md"
          style={{ gridTemplateColumns: `repeat(${numItems}, minmax(0, 1fr))` }}
        >
          {field.header.map((label: any, idx: number) => (
            <span
              key={idx}
              className="font-bold text-[#013E01] text-center truncate"
            >
              {label}
            </span>
          ))}
        </div>
      )}

      {/* ITEMS */}
      <div className="flex flex-wrap gap-4 mt-2">
        {field.items.map((item: any) => {
          const dependencyValue = item.disabledWhen
            ? useWatch({ control, name: item.disabledWhen })
            : true;
          const disabled = item.disabledWhen && !dependencyValue;

          return (
            <div
              key={item.name}
              className={item.width ?? "flex-1 min-w-[120px]"}
            >
              {item.type === "checkbox" && (
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    {...register(item.name)}
                    disabled={disabled}
                    className="w-5 h-5 accent-[#335D03]"
                  />
                  <span>{item.label}</span>
                </label>
              )}

              {(item.type === "number" || item.type === "text") && (
                <input
                  type={item.type}
                  placeholder={item.placeholder}
                  {...register(
                    item.name,
                    item.type === "number" ? { valueAsNumber: true } : {}
                  )}
                  disabled={disabled}
                  className="w-full bg-gray-50 border rounded px-3 py-2"
                />
              )}

              {item.type === "select" && (
                <select
                  {...register(item.name)}
                  disabled={disabled}
                  className="w-full bg-gray-50 border rounded px-3 py-2"
                >
                  {item.options?.map((opt: any) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              )}

              {item.type === "switch" && (
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    {...register(item.name)}
                    disabled={disabled}
                    className="w-10 h-5 accent-[#335D03] rounded-full"
                  />
                  <span>{item.label}</span>
                </label>
              )}
            </div>
          );
        })}
      </div>

      {field.separator && <div className="border-b mt-3" />}
    </div>
  );
}

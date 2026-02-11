import React from "react";
import { useWatch, useFieldArray } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";

export function CompoundField({ field, control, register }: any) {
  const { t } = useTranslation();
  if (field.type !== "compound") return null;

  const {
    fields: arrayFields,
    append,
    remove,
  } = useFieldArray({
    control,
    name: field.name,
  });

  const numItems = field.items.length;

  const handleAddRow = () => {
    const newRow: any = {};
    field.items.forEach((item: any) => {
      const fieldName = item.name.split(".").pop();
      newRow[fieldName] = item.type === "number" ? 0 : "";
    });
    append(newRow);
  };

  return (
    <div className="flex flex-col gap-4 py-4">
      {/* HEADER : Masqué sur mobile (hidden), affiché en grid sur desktop (md:grid) */}
      {field.header && field.header.length > 0 && (
        <div
          className="hidden md:grid bg-[#f2f7f2] px-4 py-2 border-b rounded-md gap-4 items-center"
          style={{
            gridTemplateColumns: `repeat(${numItems}, minmax(0, 1fr)) 40px`,
          }}
        >
          {field.header.map((label: any, idx: number) => (
            <span
              key={idx}
              className="font-bold text-[#013E01] text-sm uppercase tracking-wider"
            >
              {label}
            </span>
          ))}
          <span className="sr-only">Actions</span>
        </div>
      )}

      {/* DYNAMIC ROWS */}
      <div className="flex flex-col gap-6 md:gap-3">
        {arrayFields.map((arrayField: any, index: number) => (
          <div
            key={arrayField.id}
            className="relative grid grid-cols-1 md:grid-cols-none gap-3 p-4 md:p-0 border md:border-none rounded-lg bg-white md:bg-transparent shadow-sm md:shadow-none items-center"
            style={{
              // Sur desktop, on reprend le template dynamique
              gridTemplateColumns:
                window.innerWidth > 768
                  ? `repeat(${numItems}, minmax(0, 1fr)) 40px`
                  : "none",
            }}
          >
            {field.items.map((item: any, itemIdx: number) => {
              const fieldName = item.name.split(".").pop();
              const fullFieldName = `${field.name}.${index}.${fieldName}`;

              // Note: useWatch à l'intérieur d'une boucle peut être lourd,
              // mais pour des petits formulaires ça passe.
              const dependencyValue = item.disabledWhen
                ? useWatch({ control, name: item.disabledWhen })
                : true;
              const disabled = item.disabledWhen && !dependencyValue;

              return (
                <div key={itemIdx} className="flex flex-col gap-1 w-full">
                  {/* Label visible uniquement sur mobile pour l'accessibilité/clarté */}
                  <label className="text-xs font-semibold text-gray-500 md:hidden">
                    {field.header?.[itemIdx]}
                  </label>

                  {/* INPUT TEXT / NUMBER */}
                  {(item.type === "number" || item.type === "text") && (
                    <input
                      type={item.type}
                      placeholder={item.placeholder}
                      {...register(
                        fullFieldName,
                        item.type === "number" ? { valueAsNumber: true } : {},
                      )}
                      disabled={disabled}
                      className="w-full h-10 bg-gray-50 border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-[#335D03] focus:border-transparent outline-none transition-all disabled:opacity-50"
                    />
                  )}

                  {/* SELECT */}
                  {item.type === "select" && (
                    <select
                      {...register(fullFieldName)}
                      disabled={disabled}
                      className="w-full h-10 px-3 py-2 border border-green-300 rounded-md bg-white hover:border-green-500 focus:ring-2 focus:ring-[#335D03] outline-none transition-all disabled:opacity-50"
                    >
                      {item.options?.map((opt: any) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  )}

                  {/* CHECKBOX / SWITCH */}
                  {(item.type === "checkbox" || item.type === "switch") && (
                    <div className="flex items-center h-10 md:justify-center">
                      <input
                        type="checkbox"
                        {...register(fullFieldName)}
                        disabled={disabled}
                        className={`${item.type === "switch" ? "w-10" : "w-5"} h-5 accent-[#335D03] cursor-pointer`}
                      />
                    </div>
                  )}
                </div>
              );
            })}

            {/* DELETE BUTTON */}
            <div className="flex justify-end mt-2 md:mt-0">
              <button
                type="button"
                onClick={() => remove(index)}
                className="w-10 h-10 flex items-center justify-center text-red-500 hover:bg-red-50 hover:text-red-700 rounded-full transition-colors"
                title={t("actions.delete")}
              >
                <Trash2 size={20} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ADD BUTTON */}
      <button
        type="button"
        onClick={handleAddRow}
        className="mt-4 flex items-center justify-center gap-2 px-6 py-2.5 bg-[#335D03] text-white font-medium rounded-md hover:bg-[#264502] active:scale-95 transition-all shadow-sm w-full md:w-fit"
      >
        <Plus size={20} />
        {t("actions.add")}
      </button>

      {field.separator && <div className="border-b border-gray-200 mt-4" />}
    </div>
  );
}

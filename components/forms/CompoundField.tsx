import React from "react";
import { useWatch, useFieldArray } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";

export function CompoundField({ field, control, register, setValue }: any) {
  const { t } = useTranslation();
  if (field.type !== "compound") return null;

  // Support for dynamic arrays
  const {
    fields: arrayFields,
    append,
    remove,
  } = useFieldArray({
    control,
    name: field.name,
  });

  const numItems = field.items.length;

  // Handler to add a new row
  const handleAddRow = () => {
    const newRow: any = {};
    field.items.forEach((item: any) => {
      const fieldName = item.name.split(".").pop(); // Get last part after dot
      newRow[fieldName] = item.type === "number" ? 0 : "";
    });
    append(newRow);
  };

  // Handler to remove a row
  const handleRemoveRow = (index: number) => {
    remove(index);
  };

  return (
    <div className="flex flex-col gap-2 py-3">
      {/* HEADER DYNAMIQUE */}
      {field.header && field.header.length > 0 && (
        <div
          className="grid bg-[#f2f7f2] px-4 py-2 border-b rounded-md gap-2"
          style={{
            gridTemplateColumns: `repeat(${numItems}, minmax(0, 1fr)) auto`,
          }}
        >
          {field.header.map((label: any, idx: number) => (
            <span
              key={idx}
              className="font-bold text-[#013E01] text-center truncate"
            >
              {label}
            </span>
          ))}
          <span className="font-bold text-[#013E01] text-center w-10">
            Action
          </span>
        </div>
      )}

      {/* DYNAMIC ROWS */}
      <div className="flex flex-col gap-2 mt-2">
        {arrayFields.map((arrayField: any, index: number) => (
          <div
            key={arrayField.id}
            className="grid gap-2 items-center"
            style={{
              gridTemplateColumns: `repeat(${numItems}, minmax(0, 1fr)) auto`,
            }}
          >
            {field.items.map((item: any, itemIdx: number) => {
              const fieldName = item.name.split(".").pop(); // Get last part after dot
              const fullFieldName = `${field.name}.${index}.${fieldName}`;

              const dependencyValue = item.disabledWhen
                ? useWatch({ control, name: item.disabledWhen })
                : true;
              const disabled = item.disabledWhen && !dependencyValue;

              return (
                <div key={itemIdx} className="flex-1">
                  {item.type === "checkbox" && (
                    <label className="flex items-center gap-2 justify-center">
                      <input
                        type="checkbox"
                        {...register(fullFieldName)}
                        disabled={disabled}
                        className="w-5 h-5 accent-[#335D03]"
                      />
                    </label>
                  )}

                  {(item.type === "number" || item.type === "text") && (
                    <input
                      type={item.type}
                      placeholder={item.placeholder}
                      {...register(
                        fullFieldName,
                        item.type === "number" ? { valueAsNumber: true } : {}
                      )}
                      disabled={disabled}
                      className="w-full bg-gray-50 border rounded px-3 py-2"
                    />
                  )}

                  {item.type === "select" && (
                    <select
                      {...register(fullFieldName)}
                      disabled={disabled}
                      className="
  cursor-pointer flex items-center justify-between px-3 py-2 border rounded-md bg-white
  border-green-300
  hover:border-green-400
  focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500
"
                    >
                      {item.options?.map((opt: any) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  )}

                  {item.type === "switch" && (
                    <label className="flex items-center gap-2 justify-center">
                      <input
                        type="checkbox"
                        {...register(fullFieldName)}
                        disabled={disabled}
                        className="w-10 h-5 accent-[#335D03] rounded-full"
                      />
                    </label>
                  )}
                </div>
              );
            })}

            {/* DELETE BUTTON */}
            <button
              type="button"
              onClick={() => handleRemoveRow(index)}
              className="w-10 h-10 flex items-center justify-center text-red-600 hover:bg-red-50 rounded"
              title={t("actions.delete")}
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>

      {/* ADD BUTTON */}
      <button
        type="button"
        onClick={handleAddRow}
        className="mt-2 flex items-center gap-2 px-4 py-2 bg-[#335D03] text-white rounded hover:bg-[#4a7d05] transition-colors w-fit"
      >
        <Plus size={18} />
        {t("common.action.add")}
      </button>

      {field.separator && <div className="border-b mt-3" />}
    </div>
  );
}

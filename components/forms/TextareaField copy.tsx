import React from "react";
import { Controller } from "react-hook-form";

interface TextareaFieldProps {
  name: string;
  control: any;
  rules?: object;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  isRequired?: boolean;
  clearErrors?: (name?: string | string[]) => void;
  className?: string;
}

export const TextareaField = ({
  name,
  control,
  rules,
  label,
  placeholder,
  disabled,
  isRequired = false,
  clearErrors,
  className = "",
}: TextareaFieldProps) => {
  return (
    <div className={`flex flex-col ${className}`}>
      {label && (
        <label className="text-sm font-medium text-gray-700 mb-1">
          {label}
          {isRequired && <span className="text-red-500">*</span>}
        </label>
      )}
      <Controller
        name={name}
        control={control}
        rules={rules}
        render={({ field, fieldState }) => (
          <>
            <textarea
              {...field}
              placeholder={placeholder}
              disabled={disabled}
              onChange={(e) => {
                field.onChange(e);
                if (fieldState.error && clearErrors) {
                  clearErrors(name);
                }
              }}
              className={`
                w-full min-h-[100px] resize-y rounded-md border shadow-sm px-3 py-2
                focus:outline-none focus:ring-2 focus:ring-blue-500
                ${fieldState.error ? "border-red-500" : "border-gray-300"}
                ${
                  disabled
                    ? "bg-gray-100 cursor-not-allowed"
                    : "hover:border-gray-400"
                }
              `}
            />
            {fieldState.error && (
              <p className="text-red-500 text-sm mt-1">
                {fieldState.error.message}
              </p>
            )}
          </>
        )}
      />
    </div>
  );
};

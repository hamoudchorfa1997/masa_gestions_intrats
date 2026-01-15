import { cn } from "@/lib/utils";
import { t } from "i18next";
import React from "react";
import {
  FieldValues,
  UseFormRegister,
  FieldError,
  Path,
} from "react-hook-form";

interface TextInputProps<T extends FieldValues> {
  label?: string;
  name: keyof T;
  register: UseFormRegister<T>;
  error?: FieldError;
  required?: boolean;
  type?:
    | "text"
    | "number"
    | "date"
    | "email"
    | "password"
    | "tel"
    | "checkbox"
    | "file";
  placeholder?: string;
}

export function TextInput<T extends FieldValues>({
  label,
  name,
  register,
  error,
  required = false,
  type = "text",
  placeholder,
}: TextInputProps<T>) {
  const inputProps = type === "number" ? { valueAsNumber: true } : {};

  return (
    <div className="flex flex-col">
      <label className="block mb-1 text-sm font-medium text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>

      <input
        type={type}
        placeholder={placeholder}
        {...register(name as Path<T>, {
          required: required && t("champs_requis"),
          ...inputProps,
        })}
        className={cn(
          "w-full rounded-md border px-3 py-2 text-sm focus:outline-none",
          error
            ? "border-red-500 focus:ring-red-500"
            : "border-green-300 focus:ring-green-500 focus:border-green-500"
        )}
      />

      {error && <p className="text-red-500 text-sm mt-1">{error.message}</p>}
    </div>
  );
}

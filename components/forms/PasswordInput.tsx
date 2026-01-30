import React, { use, useState } from "react";
import {
  FieldValues,
  Path,
  UseFormRegister,
  FieldError,
} from "react-hook-form";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/router";

interface PasswordInputProps<T extends FieldValues> {
  name: keyof T;
  register: UseFormRegister<T>;
  label?: string;
  placeholder?: string;
  error?: FieldError;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export function PasswordInput<T extends FieldValues>({
  name,
  register,
  label,
  placeholder,
  error,
  required = false,
  disabled = false,
  className,
}: PasswordInputProps<T>) {
  const [showPassword, setShowPassword] = useState(false);

  const { locale } = useRouter();

  return (
    <div className={`flex flex-col ${className || ""}`}>
      {label && (
        <label className="block mb-1 text-sm font-medium text-gray-700">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <div className="relative">
        <input
          type={showPassword ? "text" : "password"}
          placeholder={placeholder}
          {...register(name as Path<T>, {
            required: required,
          })}
          className={`w-full rounded-md border px-3 py-2 text-sm focus:outline-none pr-10 ${
            error
              ? "border-red-500 focus:ring-red-500"
              : "border-green-300 focus:ring-green-500 focus:border-green-500"
          }`}
          disabled={disabled}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className={`absolute top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none ${locale === "ar" ? "left-3" : "right-3"}`}
          aria-label={showPassword ? "Hide password" : "Show password"}>
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {error && <p className="text-red-500 text-sm mt-1">{error.message}</p>}
    </div>
  );
}

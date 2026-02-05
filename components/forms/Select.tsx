import React, { useState, useRef, useEffect } from "react";
import {
  FieldValues,
  UseFormRegister,
  FieldError,
  Path,
  Control,
  UseFormSetValue,
  UseFormWatch,
} from "react-hook-form";
import { Search, ChevronDown, X } from "lucide-react";
import { useTranslation } from "react-i18next";

interface SelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

interface SelectProps<T extends FieldValues> {
  label?: string;
  name: Path<T>;
  register: UseFormRegister<T>;
  options: SelectOption[];
  error?: FieldError;
  required?: boolean;
  multiple?: boolean;
  searchable?: boolean;
  clearable?: boolean;
  disabled?: boolean;
  placeholder?: string;
  control: Control<T>;
  setValue: UseFormSetValue<T>;
  watch: UseFormWatch<T>;
  onChange?: (value: string | string[]) => void;
}

export function Select<T extends FieldValues>({
  label,
  name,
  register,
  options,
  error,
  required = false,
  multiple = false,
  searchable = false,
  clearable = false,
  disabled = false,
  placeholder,
  control,
  setValue,
  watch,
  onChange,
}: SelectProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const currentValue = watch(name);
  const { t } = useTranslation();
  const defaultPlaceholder = placeholder || t("selectionner");
  useEffect(() => {
    if (currentValue) {
      if (multiple) {
        setSelected(Array.isArray(currentValue) ? currentValue : []);
      } else {
        setSelected([currentValue]);
      }
    }
  }, [currentValue, multiple]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSearchTerm("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredOptions = searchable
    ? options.filter((option) =>
        option.label?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    : options;

  const toggleOption = (value: string) => {
    if (disabled) return;

    // Check if the option is disabled
    const option = options.find((opt) => opt.value === value);
    if (option?.disabled) return;

    let newSelected: string[];
    if (multiple) {
      newSelected = selected.includes(value)
        ? selected.filter((v) => v !== value)
        : [...selected, value];
    } else {
      newSelected = [value];
      setIsOpen(false);
    }

    setSelected(newSelected);
    const formValue = multiple ? newSelected : newSelected[0] || "";
    // Use type assertion to bypass complex type inference issues
    setValue(name, formValue as any, {
      shouldValidate: true,
    });

    // Call onChange callback if provided
    if (onChange) {
      onChange(formValue);
    }
  };

  const clearSelection = () => {
    if (disabled) return;
    setSelected([]);
    // Use type assertion to bypass complex type inference issues
    setValue(name, (multiple ? [] : "") as any, {
      shouldValidate: true,
    });

    // Call onChange callback if provided
    if (onChange) {
      onChange(multiple ? [] : "");
    }
  };

  const handleDropdownToggle = () => {
    if (disabled) return;
    setIsOpen(!isOpen);
    if (!isOpen && searchable) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    }
  };

  const getDisplayText = () => {
    if (selected.length === 0) return defaultPlaceholder;

    if (multiple) {
      return selected
        .map((v) => options.find((o) => o.value === v)?.label)
        .filter(Boolean)
        .join(", ");
    }

    return (
      options.find((o) => o.value === selected[0])?.label || defaultPlaceholder
    );
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>

      <div
        onClick={handleDropdownToggle}
        className={`
  cursor-pointer flex items-center justify-between px-3 py-2 border rounded-md bg-white
  ${error ? "border-red-500 focus-within:ring-red-500" : "border-green-300"}
  ${disabled ? "bg-gray-100 cursor-not-allowed" : "hover:border-green-400"}
  focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500
`}>
        <span
          className={`truncate ${
            selected.length === 0 ? "text-gray-500" : "text-gray-900"
          }`}>
          {getDisplayText()}
        </span>

        <div className="flex items-center gap-2">
          {clearable && selected.length > 0 && !disabled && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                clearSelection();
              }}
              className="text-gray-400 hover:text-gray-600">
              <X size={16} />
            </button>
          )}
          <ChevronDown
            size={16}
            className={`text-gray-400 transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </div>
      </div>

      {isOpen && (
        <div className="absolute z-50 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-hidden">
          {searchable && (
            <div className="p-2 border-b border-gray-200">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={t("Rechercher")}
                  className="pl-9 pr-3 py-2 w-full border border-green-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                />
              </div>
            </div>
          )}

          <div className="max-h-48 overflow-auto">
            {filteredOptions.length === 0 ? (
              <div className="px-3 py-2 text-gray-500 text-center">
                {t("aucun_resultat")}
              </div>
            ) : (
              filteredOptions.map((option) => (
                <div
                  key={option.value}
                  onClick={() => toggleOption(option.value)}
                  className={`
                      px-3 py-2 hover:bg-green-50
                      ${option.disabled ? "cursor-not-allowed" : "cursor-pointer"}
                      ${
                        selected.includes(option.value)
                          ? "bg-green-100 font-medium text-green-900"
                          : "text-gray-900"
                      }
                      ${
                        option.disabled
                          ? "bg-gray-50 text-gray-400 hover:bg-gray-50"
                          : ""
                      }
                    `}>
                  <div className="flex items-center justify-between">
                    <span>{option.label}</span>
                    {multiple && selected.includes(option.value) && (
                      <div className="w-4 h-4 bg-green-600 rounded-sm flex items-center justify-center">
                        <div className="w-2 h-2 bg-white rounded-sm"></div>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {error && <p className="text-red-500 text-sm mt-1">{error.message}</p>}

      {/* Hidden input for form registration */}
      <input
        type="hidden"
        {...register(name, { required: required && t("champs_requis") })}
        value={multiple ? selected.join(",") : selected[0] || ""}
      />
    </div>
  );
}

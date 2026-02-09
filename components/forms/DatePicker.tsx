import React, { forwardRef } from "react";
import RNDatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { format } from "date-fns";
import { Calendar as CalendarIcon, X } from "lucide-react";
import {
  FieldValues,
  Path,
  Control,
  Controller,
  FieldError,
} from "react-hook-form";

interface DatePickerProps<T extends FieldValues> {
  label: string;
  name: Path<T>;
  control: Control<T>;
  error?: FieldError;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  minDate?: Date;
  maxDate?: Date;
  dateFormat?: string;
  isClearable?: boolean;
  className?: string;
  showTimeSelect?: boolean;
  timeFormat?: string;
  timeIntervals?: number;
  excludeDates?: Date[];
  includeDates?: Date[];
  filterDate?: (date: Date) => boolean;
  locale?: string;
  showMonthDropdown?: boolean;
  showYearDropdown?: boolean;
  dropdownMode?: "scroll" | "select";
  yearDropdownItemNumber?: number;
  inline?: boolean;
}

// Custom input pour DatePicker
const CustomInput = forwardRef<
  HTMLInputElement,
  {
    value?: string;
    onClick?: () => void;
    placeholder?: string;
    disabled?: boolean;
    error?: boolean;
    isClearable?: boolean;
    onClear?: () => void;
    label: string;
    required?: boolean;
  }
>(
  (
    {
      value,
      onClick,
      placeholder,
      disabled,
      error,
      isClearable,
      onClear,
      label,
      required,
    },
    ref,
  ) => (
    <div className="flex flex-col">
      {/* Label */}
      <label className="text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>

      {/* Champ input */}
      <div className="relative">
        <input
          ref={ref}
          value={value || ""}
          onClick={onClick}
          placeholder={placeholder}
          disabled={disabled}
          readOnly
          className={`
            w-full px-3 py-2 pl-10 pr-10 rounded-lg border shadow-sm 
            text-sm placeholder-gray-400
            focus:outline-none focus:ring-2 focus:ring-blue-500
            ${error ? "border-red-500" : "border-gray-300"}
            ${
              disabled
                ? "bg-gray-100 cursor-not-allowed"
                : "hover:border-gray-400"
            }
          `}
        />
        {/* Icône calendrier */}
        <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

        {/* Bouton clear */}
        {isClearable && value && !disabled && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClear?.();
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  ),
);
CustomInput.displayName = "CustomInput";

// Composant principal
export function DatePicker<T extends FieldValues>({
  label,
  name,
  control,
  error,
  required = false,
  placeholder = "Sélectionner une date",
  disabled = false,
  minDate,
  maxDate,
  dateFormat = "dd/MM/yyyy",
  isClearable = false,
  className = "",
  showTimeSelect = false,
  timeFormat = "HH:mm",
  timeIntervals = 15,
  excludeDates,
  includeDates,
  filterDate,
  locale = "fr",
  showMonthDropdown = false,
  showYearDropdown = false,
  dropdownMode = "scroll",
  yearDropdownItemNumber = 10,
  inline = false,
}: DatePickerProps<T>) {
  const getDateFormat = () =>
    showTimeSelect ? `${dateFormat} ${timeFormat}` : dateFormat;

  return (
    <div className={`flex flex-col ${className}`}>
      <Controller
        name={name}
        control={control}
        rules={{
          required: required && "Ce champ est requis",
          validate: (value) => {
            if (!value) return true;
            const dateValue = value as Date;

            if (minDate && dateValue < minDate) {
              return `La date doit être après le ${format(
                minDate,
                dateFormat,
              )}`;
            }
            if (maxDate && dateValue > maxDate) {
              return `La date doit être avant le ${format(
                maxDate,
                dateFormat,
              )}`;
            }
            return true;
          },
        }}
        render={({ field }) => (
          <RNDatePicker
            selected={field.value}
            onChange={(date: Date | null) => field.onChange(date)}
            onBlur={field.onBlur}
            disabled={disabled}
            minDate={minDate}
            maxDate={maxDate}
            excludeDates={excludeDates}
            includeDates={includeDates}
            filterDate={filterDate}
            dateFormat={getDateFormat()}
            placeholderText={placeholder}
            showTimeSelect={showTimeSelect}
            timeFormat={timeFormat}
            timeIntervals={timeIntervals}
            locale={locale}
            showMonthDropdown={showMonthDropdown}
            showYearDropdown={showYearDropdown}
            dropdownMode={dropdownMode}
            yearDropdownItemNumber={yearDropdownItemNumber}
            inline={inline}
            isClearable={isClearable}
            customInput={
              <CustomInput
                label={label}
                required={required}
                placeholder={placeholder}
                disabled={disabled}
                error={!!error}
                isClearable={isClearable}
                onClear={() => field.onChange(null)}
              />
            }
            popperClassName="z-50"
            calendarClassName="shadow-lg border border-gray-200 rounded-lg p-2"
            wrapperClassName="w-full"
          />
        )}
      />

      {/* Message d’erreur */}
      {error && <p className="text-red-500 text-sm mt-1">{error.message}</p>}
    </div>
  );
}

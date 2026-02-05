import React from "react";
import {
  Controller,
  FieldValues,
  Path,
  UseFormSetValue,
} from "react-hook-form";
import { FormFieldProps, FieldCondition } from "./types";
import { TextInput } from "./Input";
import { DatePicker } from "@/components/forms/DatePicker";
import { Select } from "@/components/forms/Select";
import { TextareaField } from "./TextareaField";
import { useRouter } from "next/router";
import { FileUpload, type FileUploadRef } from "./FileUpload";
import { ProductField } from "./ProductField";
import { ProductFieldWithLots } from "./ProductFieldWithLots";
import { CompoundField } from "./CompoundField";
import { PasswordInput } from "./PasswordInput";

export function FormField<T extends FieldValues>({
  field,
  register,
  control,
  errors,
  watch,
  values,
  setValue,
  fileUploadRefs,
}: FormFieldProps<T> & {
  setValue: UseFormSetValue<T>;
  fileUploadRefs?: React.MutableRefObject<Record<string, FileUploadRef | null>>;
}) {
  const { locale } = useRouter();
  const evaluateCondition = (condition: FieldCondition): boolean => {
    const fieldValue = watch(condition.field);

    switch (condition.operator) {
      case "equals":
        return fieldValue === condition.value;
      case "notEquals":
        return fieldValue !== condition.value;
      case "contains":
        return Array.isArray(fieldValue)
          ? fieldValue.includes(condition.value)
          : String(fieldValue || "").includes(String(condition.value));
      case "notContains":
        return Array.isArray(fieldValue)
          ? !fieldValue.includes(condition.value)
          : !String(fieldValue || "").includes(String(condition.value));
      case "empty":
        return (
          !fieldValue || (Array.isArray(fieldValue) && fieldValue.length === 0)
        );
      case "notEmpty":
        return (
          fieldValue && (!Array.isArray(fieldValue) || fieldValue.length > 0)
        );
      case "greaterThan":
        return Number(fieldValue) > Number(condition.value);
      case "lessThan":
        return Number(fieldValue) < Number(condition.value);
      case "greaterThanOrEqual":
        return Number(fieldValue) >= Number(condition.value);
      case "lessThanOrEqual":
        return Number(fieldValue) <= Number(condition.value);
      case "startsWith":
        return String(fieldValue || "").startsWith(String(condition.value));
      case "endsWith":
        return String(fieldValue || "").endsWith(String(condition.value));
      case "matches":
        const regex =
          condition.value instanceof RegExp
            ? condition.value
            : new RegExp(condition.value);
        return regex.test(String(fieldValue || ""));
      default:
        return true;
    }
  };

  const evaluateVisibilityRule = (rule: any): boolean => {
    // Handle simple condition
    if (rule.field && rule.operator) {
      return evaluateCondition(rule);
    }

    // Handle complex conditional logic (AND/OR)
    if (rule.operator === "AND") {
      return rule.conditions.every((condition: any) =>
        evaluateVisibilityRule(condition),
      );
    }

    if (rule.operator === "OR") {
      return rule.conditions.some((condition: any) =>
        evaluateVisibilityRule(condition),
      );
    }

    return true;
  };

  const isVisible = (() => {
    // Use new visibility rule if available
    if (field.visibilityRule) {
      return evaluateVisibilityRule(field.visibilityRule);
    }

    // Fall back to legacy conditions for backward compatibility
    if (field.conditions) {
      return field.conditions.every(evaluateCondition);
    }

    // Default to visible if no conditions
    return true;
  })();

  if (!isVisible || field.isHidden) return null;

  const commonProps = {
    label: field.label,
    name: field.name as any,
    required: field.isRequired,
    error: errors[field.name],
    disabled: field.isDisabled,
    className: field.className,
    locale: locale,
  };

  switch (field.type) {
    case "date":
      return (
        <DatePicker
          {...commonProps}
          control={control}
          minDate={field.minDate}
          maxDate={field.maxDate}
          dateFormat={field.dateFormat}
          showTimeSelect={field.showTimeSelect}
          timeFormat={field.timeFormat}
          timeIntervals={field.timeIntervals}
          excludeDates={field.excludeDates}
          includeDates={field.includeDates}
          filterDate={field.filterDate}
          locale={field.locale ?? "fr"}
          showMonthDropdown={field.showMonthDropdown}
          showYearDropdown={field.showYearDropdown}
          dropdownMode={field.dropdownMode}
          yearDropdownItemNumber={field.yearDropdownItemNumber}
          inline={field.isInline}
          placeholder={"placeholder" in field ? field.placeholder : undefined}
          isClearable={true}
        />
      );
    case "select":
      return (
        <Select
          {...commonProps}
          register={register}
          options={field.options}
          multiple={field.isMultiple}
          searchable={field.isSearchable}
          clearable={field.isClearable}
          control={control}
          setValue={setValue}
          watch={watch}
          onChange={field.onChange}
        />
      );

    case "textarea":
      return (
        <TextareaField
          control={control}
          name={field.name}
          rules={field.validation}
          label={field.label}
          placeholder={"placeholder" in field ? field.placeholder : undefined}
        />
      );

    case "file":
      return (
        <FileUpload
          ref={(ref) => {
            if (fileUploadRefs) {
              fileUploadRefs.current[field.name] = ref;
            }
          }}
          label={field.label}
          name={field.name}
          control={control}
          accept={field.accept}
          multiple={field.isMultiple}
          required={field.isRequired}
          error={errors[field.name]}
          disabled={field.isDisabled}
          className={field.className}
          maxFiles={field.maxFiles}
          maxSizeMB={field.maxSizeMB}
          resourceType={field.resourceType}
          subFolder={field.subFolder}
        />
      );
    case "product":
      return field.withLots ? (
        <ProductFieldWithLots
          {...field}
          control={control}
          register={register}
          sourceEntrepotId={field.sourceEntrepotId}
        />
      ) : (
        <ProductField
          {...field}
          control={control}
          register={register}
          setValue={setValue}
        />
      );
    case "compound":
      return (
        <CompoundField
          field={field}
          control={control}
          register={register}
          setValue={setValue}
        />
      );

    default:
      // Handle password type with show/hide button
      if (field.type === "password") {
        return (
          <PasswordInput
            name={field.name}
            register={register}
            label={field.label}
            placeholder={"placeholder" in field ? field.placeholder : undefined}
            error={errors[field.name]}
            required={field.isRequired}
            disabled={field.isDisabled}
            className={field.className}
          />
        );
      }

      return (
        <TextInput
          {...commonProps}
          register={register}
          type={
            field.type as
              | "number"
              | "text"
              | "password"
              | "email"
              | "tel"
              | "date"
              | "checkbox"
              | "file"
              | undefined
          }
          placeholder={"placeholder" in field ? field.placeholder : undefined}
        />
      );
  }
}

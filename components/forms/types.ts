import { z } from "zod";
import { FieldValues, Path } from "react-hook-form";
import { Group } from "next/dist/shared/lib/router/utils/route-regex";

export type BaseFieldProps = {
  label?: string;
  isRequired?: boolean;
  isDisabled?: boolean;
  isHidden?: boolean;
  description?: string;
  className?: string;
};

export type TextFieldConfig = BaseFieldProps & {
  type:
    | "text"
    | "password"
    | "email"
    | "number"
    | "tel"
    | "richText"
    | "textarea"
    | "dynamicOptions"
    | "product";
  placeholder?: string;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
};

export type RadioFieldConfig = BaseFieldProps & {
  type: "radio";
  options: Array<{ label: string; value: string }>;
};

export type CheckboxFieldConfig = BaseFieldProps & {
  type: "checkbox";
};

export type FileUploadFieldConfig = BaseFieldProps & {
  type: "file";
  accept?: string;
  isMultiple?: boolean;
  maxFiles?: number;
  maxSizeMB?: number;
  placeholder?: string;
  resourceType?: string; // e.g., 'codeRoute', 'questions'
  subFolder?: string; // e.g., 'fr', 'ar' for audio files
};

export type DateFieldConfig = BaseFieldProps & {
  type: "date";
  minDate?: Date;
  maxDate?: Date;
  dateFormat?: string;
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
  isInline?: boolean;
  placeholder?: string;
};

export type SelectFieldConfig = BaseFieldProps & {
  type: "select";
  options: Array<{ label: string; value: string }>;
  isMultiple?: boolean;
  isSearchable?: boolean;
  isClearable?: boolean;
  onChange?: (value: string | string[] | any) => void;
};
export type ProductFieldConfig = BaseFieldProps & {
  type: string;
  name?: string;
  extraColumns?: ExtraColumn[];
  withLots?: boolean;
  sourceEntrepotId?: string;
  campaignProductIds?: string[]; // Filter to only show these product IDs
  product?: {
    label?: string;
    unit?: string;
    quantityName?: string;
  };
};

export type FieldCondition = {
  field?: string;
  operator:
    | "equals"
    | "notEquals"
    | "contains"
    | "notContains"
    | "empty"
    | "notEmpty"
    | "greaterThan"
    | "lessThan"
    | "greaterThanOrEqual"
    | "lessThanOrEqual"
    | "startsWith"
    | "endsWith"
    | "matches"; // for regex matching
  value?: any;
};

export type ConditionalLogic = {
  operator: "AND" | "OR";
  conditions: (FieldCondition | ConditionalLogic)[];
};

export type FieldVisibilityRule = FieldCondition | ConditionalLogic;

export type ValidationRule = {
  // Basic validation
  isRequired?: boolean | string;

  // String validation
  minLength?: number | { value: number; message?: string };
  maxLength?: number | { value: number; message?: string };
  pattern?: RegExp | { value: RegExp; message?: string };
  email?: boolean | string;
  url?: boolean | string;
  uuid?: boolean | string;

  // Number validation
  min?: number | { value: number; message?: string };
  max?: number | { value: number; message?: string };
  positive?: boolean | string;
  negative?: boolean | string;
  integer?: boolean | string;
  finite?: boolean | string;

  // Date validation
  minDate?: Date | { value: Date; message?: string };
  maxDate?: Date | { value: Date; message?: string };

  // Array validation
  minItems?: number | { value: number; message?: string };
  maxItems?: number | { value: number; message?: string };
  unique?: boolean | string;

  // String format validation
  startsWith?: string | { value: string; message?: string };
  endsWith?: string | { value: string; message?: string };
  includes?: string | { value: string; message?: string };

  // Custom validation
  custom?: (value: any) => boolean | string;
  refine?: Array<{
    condition: (value: any) => boolean;
    message: string;
  }>;
};

export type FormFieldConfig = (
  | TextFieldConfig
  | DateFieldConfig
  | SelectFieldConfig
  | FileUploadFieldConfig
  | RadioFieldConfig
  | CheckboxFieldConfig
  | ProductFieldConfig
  | CompoundFieldConfig
) & {
  name?: string;
  validation?: ValidationRule;
  conditions?: FieldCondition[]; // Legacy support - simple conditions
  visibilityRule?: FieldVisibilityRule; // New complex conditional logic
  /*renderField?: (props: {
    field: FormFieldConfig;
    register: any;
    control: any;
    errors: any;
    values: any;
    setValue: any;
    value?: any;
    onChange?: (val: any) => void;
  }) => React.ReactNode;
  renderButtons?: (props: {
    handleSubmit: () => void;
    handleReset: () => void;
    isSubmitting: boolean;
  }) => React.ReactNode;*/
};
export type CompoundFieldConfig = BaseFieldProps & {
  type: string;

  header?: string[];

  items: CompoundItem[];

  layout?: "between" | "start"; // alignement
  separator?: boolean;
};

export type FormConfig = {
  fields?: FormFieldConfig[];
  numberCols?: number;
  groupsContainerClassName?: string;
  groups?: {
    icon?: React.ReactNode;
    iconColor?: string;
    fields: FormFieldConfig[];
    useDb?: boolean;
    render?: () => React.ReactNode;
  }[];
  onSubmit: (data: any) => void;
  defaultValues?: Record<string, any>;
  className?: string;
  submitButtonText?: string;
  resetButtonText?: string;
  hasResetButton?: boolean;
  isSubmitting?: boolean;
  forceEnableSubmit?: boolean;
};

export type FormFieldProps<T extends FieldValues> = {
  field: FormFieldConfig & any;
  register: any;
  control: any;
  errors: any;
  watch: any;
  values: T;
};
export type CompoundItemType =
  | "checkbox"
  | "text"
  | "number"
  | "select"
  | "switch";

export interface CompoundItem {
  name: string;
  type: CompoundItemType;
  label?: string;
  placeholder?: string;
  options?: { label: string; value: string }[]; // select
  disabledWhen?: string; // dépend d’un autre champ
  width?: string; // ex: "w-24", "flex-1"
}
export interface ExtraColumn {
  header: string;
  name: string;
  hasUnit?: boolean;
}

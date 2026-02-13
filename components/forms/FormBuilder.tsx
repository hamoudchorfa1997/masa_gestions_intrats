import React, {
  forwardRef,
  useImperativeHandle,
  useState,
  useRef,
  useEffect,
} from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FormConfig, FormFieldConfig } from "./types";
import { FormField } from "./FormField";
import InputGroup from "./InputGroup";
import { Button } from "../ui/button";
import { FileUploadRef } from "./FileUpload";

import { useTranslation } from "react-i18next";
import { FormGroupLayout } from "../layout/FormGroupLayout";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/router";
import { useRouter as useNavigate } from "next/navigation";
import { get } from "http";

const generateZodSchema = (fields: FormFieldConfig[]) => {
  const schema: Record<string, any> = {};

  fields.forEach((field) => {
    let fieldSchema: any;
    const validation = field.validation;

    switch (field.type) {
      case "text":
      case "password":
      case "tel":
        fieldSchema = z.string();
        break;
      case "email":
        fieldSchema = z.string();
        if (validation?.email !== false) {
          const emailMessage =
            typeof validation?.email === "string"
              ? validation.email
              : "Format d'email invalide";
          fieldSchema = fieldSchema.email(emailMessage);
        }
        break;
      case "number":
        fieldSchema = z.coerce.number();
        break;
      case "date":
        fieldSchema = z.date({
          // required_error: "Date requise",
          // invalid_type_error: "Date invalide",
        });
        break;
      case "select":
        if ((field as any).isMultiple) {
          fieldSchema = z.array(z.string());
        } else {
          fieldSchema = z.string();
        }
        break;
      case "file":
        // File can be a single object or array of objects
        fieldSchema = z.any();
        break;
      default:
        fieldSchema = z.any();
    }

    if (
      field.type === "text" ||
      field.type === "password" ||
      field.type === "tel" ||
      field.type === "email"
    ) {
      // Then apply required using nonempty()
      if (field.isRequired || validation?.isRequired) {
        const message =
          typeof field.isRequired === "string"
            ? field.isRequired
            : typeof validation?.isRequired === "string"
              ? validation.isRequired
              : "Ce champ est requis";
        fieldSchema = fieldSchema.nonempty(message);
      } else {
        fieldSchema = fieldSchema.optional();
      }

      // Apply pattern first
      if (validation?.pattern) {
        const pattern =
          validation.pattern instanceof RegExp
            ? validation.pattern
            : validation.pattern.value;
        const message =
          typeof validation.pattern === "object" &&
          "message" in validation.pattern &&
          validation.pattern.message
            ? validation.pattern.message
            : "Format invalide";
        fieldSchema = fieldSchema.refine((val: string) => pattern.test(val), {
          message,
        });
      }
    } else {
      // Keep existing refine logic for number, date, select, switch, file
      if (field.isRequired || validation?.isRequired) {
        const message =
          typeof field.isRequired === "string"
            ? field.isRequired
            : typeof validation?.isRequired === "string"
              ? validation.isRequired
              : "Ce champ est requis";

        fieldSchema = fieldSchema.refine(
          (value: any) => {
            if (field.type === "select" && (field as any).isMultiple) {
              return Array.isArray(value) && value.length > 0;
            } else if (field.type === "select") {
              return value && value.length > 0;
            } else if (field.type === "date") {
              return value !== null && value !== undefined;
            } else if (field.type === "number") {
              return value !== null && value !== undefined && !isNaN(value);
            } else if (field.type === "file") {
              // Validate file upload
              if ((field as any).isMultiple) {
                return Array.isArray(value) && value.length > 0;
              } else {
                return value !== null && value !== undefined;
              }
            } else {
              return value && value.length > 0;
            }
          },
          { message },
        );
      } else {
        fieldSchema = fieldSchema.optional();
      }
    }

    // Apply validation rules
    if (validation) {
      // String validations
      if (validation.minLength && fieldSchema instanceof z.ZodString) {
        const minLength =
          typeof validation.minLength === "number"
            ? validation.minLength
            : validation.minLength.value;
        const message =
          typeof validation.minLength === "object" &&
          validation.minLength.message
            ? validation.minLength.message
            : `Minimum ${minLength} caractères`;
        fieldSchema = fieldSchema.min(minLength, message);
      }

      if (validation.maxLength && fieldSchema instanceof z.ZodString) {
        const maxLength =
          typeof validation.maxLength === "number"
            ? validation.maxLength
            : validation.maxLength.value;
        const message =
          typeof validation.maxLength === "object" &&
          validation.maxLength.message
            ? validation.maxLength.message
            : `Maximum ${maxLength} caractères`;
        fieldSchema = fieldSchema.max(maxLength, message);
      }

      if (validation.pattern && fieldSchema instanceof z.ZodString) {
        const pattern =
          validation.pattern instanceof RegExp
            ? validation.pattern
            : validation.pattern.value;
        const message =
          typeof validation.pattern === "object" &&
          "message" in validation.pattern &&
          validation.pattern.message
            ? validation.pattern.message
            : "Format invalide";
        fieldSchema = fieldSchema.refine((val: string) => pattern.test(val), {
          message,
        });
      }

      // Number validations
      if (validation.min !== undefined && fieldSchema instanceof z.ZodNumber) {
        const min =
          typeof validation.min === "number"
            ? validation.min
            : validation.min.value;
        const message =
          typeof validation.min === "object" && validation.min.message
            ? validation.min.message
            : `Minimum ${min}`;
        fieldSchema = fieldSchema.min(min, message);
      }

      if (validation.max !== undefined && fieldSchema instanceof z.ZodNumber) {
        const max =
          typeof validation.max === "number"
            ? validation.max
            : validation.max.value;
        const message =
          typeof validation.max === "object" && validation.max.message
            ? validation.max.message
            : `Maximum ${max}`;
        fieldSchema = fieldSchema.max(max, message);
      }

      if (validation.positive && fieldSchema instanceof z.ZodNumber) {
        const message =
          typeof validation.positive === "string"
            ? validation.positive
            : "Doit être un nombre positif";
        fieldSchema = fieldSchema.positive(message);
      }

      if (validation.negative && fieldSchema instanceof z.ZodNumber) {
        const message =
          typeof validation.negative === "string"
            ? validation.negative
            : "Doit être un nombre négatif";
        fieldSchema = fieldSchema.negative(message);
      }

      if (validation.integer && fieldSchema instanceof z.ZodNumber) {
        const message =
          typeof validation.integer === "string"
            ? validation.integer
            : "Doit être un nombre entier";
        fieldSchema = fieldSchema.int(message);
      }

      if (validation.finite && fieldSchema instanceof z.ZodNumber) {
        const message =
          typeof validation.finite === "string"
            ? validation.finite
            : "Doit être un nombre fini";
        fieldSchema = fieldSchema.finite(message);
      }

      // URL validation
      if (validation.url && fieldSchema instanceof z.ZodString) {
        const message =
          typeof validation.url === "string"
            ? validation.url
            : "Format d'URL invalide";
        fieldSchema = fieldSchema.url(message);
      }

      // UUID validation
      if (validation.uuid && fieldSchema instanceof z.ZodString) {
        const message =
          typeof validation.uuid === "string"
            ? validation.uuid
            : "Format UUID invalide";
        fieldSchema = fieldSchema.uuid(message);
      }

      // String format validations
      if (validation.startsWith && fieldSchema instanceof z.ZodString) {
        const startsWith =
          typeof validation.startsWith === "string"
            ? validation.startsWith
            : validation.startsWith.value;
        const message =
          typeof validation.startsWith === "object" &&
          validation.startsWith.message
            ? validation.startsWith.message
            : `Doit commencer par "${startsWith}"`;
        fieldSchema = fieldSchema.startsWith(startsWith, message);
      }

      if (validation.endsWith && fieldSchema instanceof z.ZodString) {
        const endsWith =
          typeof validation.endsWith === "string"
            ? validation.endsWith
            : validation.endsWith.value;
        const message =
          typeof validation.endsWith === "object" && validation.endsWith.message
            ? validation.endsWith.message
            : `Doit se terminer par "${endsWith}"`;
        fieldSchema = fieldSchema.endsWith(endsWith, message);
      }

      if (validation.includes) {
        const includes =
          typeof validation.includes === "string"
            ? validation.includes
            : validation.includes.value;
        const message =
          typeof validation.includes === "object" && validation.includes.message
            ? validation.includes.message
            : `Doit contenir "${includes}"`;
        fieldSchema = fieldSchema.includes(includes, message);
      }

      // Array validations
      if (validation.minItems && fieldSchema instanceof z.ZodArray) {
        const minItems =
          typeof validation.minItems === "number"
            ? validation.minItems
            : validation.minItems.value;
        const message =
          typeof validation.minItems === "object" && validation.minItems.message
            ? validation.minItems.message
            : `Minimum ${minItems} éléments`;
        fieldSchema = fieldSchema.min(minItems, message);
      }

      if (validation.maxItems && fieldSchema instanceof z.ZodArray) {
        const maxItems =
          typeof validation.maxItems === "number"
            ? validation.maxItems
            : validation.maxItems.value;
        const message =
          typeof validation.maxItems === "object" && validation.maxItems.message
            ? validation.maxItems.message
            : `Maximum ${maxItems} éléments`;
        fieldSchema = fieldSchema.max(maxItems, message);
      }

      // Date validations
      if (validation.minDate && fieldSchema instanceof z.ZodDate) {
        const minDate =
          validation.minDate instanceof Date
            ? validation.minDate
            : validation.minDate.value;
        const message =
          typeof validation.minDate === "object" &&
          "message" in validation.minDate &&
          validation.minDate.message
            ? validation.minDate.message
            : `Date doit être après le ${minDate.toLocaleDateString()}`;
        fieldSchema = fieldSchema.min(minDate, message);
      }

      if (validation.maxDate && fieldSchema instanceof z.ZodDate) {
        const maxDate =
          validation.maxDate instanceof Date
            ? validation.maxDate
            : validation.maxDate.value;
        const message =
          typeof validation.maxDate === "object" &&
          "message" in validation.maxDate &&
          validation.maxDate.message
            ? validation.maxDate.message
            : `Date doit être avant le ${maxDate.toLocaleDateString()}`;
        fieldSchema = fieldSchema.max(maxDate, message);
      }

      // Custom validation
      if (validation.custom) {
        fieldSchema = fieldSchema.superRefine((value: any, ctx: any) => {
          const result = validation.custom!(value);

          // If result is false or a string (error message), validation failed
          if (result === false || typeof result === "string") {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message:
                typeof result === "string"
                  ? result
                  : "Validation personnalisée échouée",
            });
          }
        });
      }

      // Multiple custom validations
      if (validation.refine) {
        validation.refine.forEach((rule) => {
          fieldSchema = fieldSchema.refine(rule.condition, {
            message: rule.message,
          });
        });
      }
    }

    if (field.name) {
      schema[field.name] = fieldSchema;
    }
  });

  return z.object(schema);
};

export const FormBuilder = forwardRef(
  (
    {
      numberCols,
      fields,
      groups,
      onSubmit,
      defaultValues = {},
      className = "",
      groupsContainerClassName = "",
      submitButtonText = "common.save",
      resetButtonText = "common.cancel",
      hasResetButton = false,
      forceEnableSubmit = false,
    }: FormConfig,
    ref,
  ) => {
    // const schema = generateZodSchema(fields || []);
    const { locale } = useRouter();
    const fileUploadRefs = useRef<Record<string, FileUploadRef | null>>({});

    const allFields = [
      ...(fields || []),
      ...(groups?.flatMap((group) => group.fields) || []),
    ];

    const schema = generateZodSchema(allFields);

    const methods = useForm({
      resolver: zodResolver(schema),
      shouldUnregister: true,
      defaultValues,
      mode: "onChange",
      reValidateMode: "onChange",
    });

    const {
      register,
      handleSubmit,
      control,
      watch,
      reset,
      setValue,
      trigger,
      formState: { errors, isSubmitting, isValid },
    } = methods;

    // Reset form when defaultValues change (important for edit mode)
    useEffect(() => {
      if (defaultValues && Object.keys(defaultValues).length > 0) {
        console.log("Resetting form with default values:", defaultValues);
        reset(defaultValues);
      }
    }, [defaultValues, reset]);

    useImperativeHandle(ref, () => ({
      resetForm: () => reset(defaultValues),
      reset: (values: any) => reset(values),
      submitForm: async () => {
        // Upload all pending files before returning data
        const fileUploadPromises = Object.values(fileUploadRefs.current)
          .filter((ref): ref is FileUploadRef => ref !== null)
          .map((ref) => ref.uploadPendingFiles());

        if (fileUploadPromises.length > 0) {
          console.log("Uploading pending files...");
          await Promise.all(fileUploadPromises);
          console.log("Files uploaded successfully");
        }

        // Get current form values after file uploads
        const values = watch();
        console.log("Form values after upload:", values);

        return values;
      },
    }));
    const watchedValues = watch();
    const [currentStep, setCurrentStep] = useState(0); // étape courante
    // const [completedSteps, setCompletedSteps] = useState<any | []>([]);

    // Filtrer les erreurs pour n'inclure que celles du groupe actuel
    const currentStepFields =
      groups?.[currentStep]?.fields.map((f) => f.name) || [];
    const filteredErrors = groups
      ? Object.fromEntries(
          Object.entries(errors).filter(([key]) =>
            currentStepFields.includes(key),
          ),
        )
      : errors; // If no groups, pass all errors

    const { t } = useTranslation();
    const router = useNavigate();
    const onFormSubmit = async (data: any) => {
      try {
        // Upload all pending files before form submission
        const fileUploadPromises = Object.values(fileUploadRefs.current)
          .filter((ref): ref is FileUploadRef => ref !== null)
          .map((ref) => ref.uploadPendingFiles());

        if (fileUploadPromises.length > 0) {
          console.log("Uploading pending files...");
          await Promise.all(fileUploadPromises);
          console.log("Files uploaded successfully");
        }

        // Get updated form values after file uploads (includes S3 URLs)
        const updatedData = watch();
        console.log("Form data with S3 URLs:", updatedData);

        // Submit the form with uploaded file URLs
        await onSubmit(updatedData);
      } catch (error) {
        console.error("Form submission error:", error);
        throw error;
      }
    };

    const handleReset = () => {
      reset(defaultValues);
      router.back();
    };

    return (
      <FormProvider {...methods}>
        <form
          onSubmit={handleSubmit(onFormSubmit)}
          className={`space-y-4 ${className}`}
        >
          {fields?.map((field) => (
            <FormField
              key={field.name}
              field={field}
              register={register}
              control={control}
              errors={filteredErrors}
              watch={watch}
              values={watchedValues}
              setValue={setValue}
              fileUploadRefs={fileUploadRefs}
            />
          ))}

          <div
            className={`w-full max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-${
              numberCols || 1
            } gap-4 ${groupsContainerClassName}`}
          >
            {groups?.map((group, index) => (
              <InputGroup
                key={index}
                icon={group.icon}
                iconColor={group.iconColor}
                fields={group.fields}
                register={register}
                control={control}
                errors={errors}
                watch={watch}
                values={watchedValues}
                setValue={setValue}
                numberCols={numberCols}
                fileUploadRefs={fileUploadRefs}
              >
                {group.render && group.render()}
              </InputGroup>
            ))}
          </div>

          <div
            className={`flex justify-end gap-10 items-center col-span-${numberCols}  mt-4`}
          >
            <Button variant="outline" type="button" onClick={handleReset}>
              {resetButtonText ? t(resetButtonText) : t("common.cancel")}
            </Button>
            <Button
              type="submit"
              key="submit-button"
              disabled={isSubmitting}
              className="px-4 py-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {isSubmitting ? t("en_cours") : t(submitButtonText)}{" "}
              {locale === "ar" ? (
                <ChevronLeft size={18} className="ml-2" />
              ) : (
                <ChevronRight size={18} />
              )}
            </Button>
          </div>
        </form>
      </FormProvider>
    );
  },
);

FormBuilder.displayName = "FormBuilder";

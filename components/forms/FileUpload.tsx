import { Controller, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useRef, useState } from "react";

type FileUploadProps = {
  name: string;
  label?: string;
  accept?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  control?: any;
  multiple?: boolean;
  maxFiles?: number;
  maxSizeMB?: number;
  // upload config
  resourceType?: string;
  subFolder?: string;
  error?: any;
};

export function FileUpload({
  name,
  label,
  accept,
  required,
  disabled,
  className = "",
  resourceType = "default",
  subFolder,
  control = useFormContext().control,
  multiple,
  maxFiles,
  maxSizeMB,
  error,
}: FileUploadProps) {
  const { t } = useTranslation();
  // const { control } = useFormContext();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const uploadToS3 = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("resourceType", resourceType);
    if (subFolder) formData.append("subFolder", subFolder);

    const res = await fetch("/api/upload/presigned-url", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      throw new Error("Upload failed");
    }

    const data = await res.json();
    return data.fileUrl; //  path stocké en DB
  };

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { value, onChange } }) => {
        const fileName =
          typeof value === "string"
            ? value.split("/").pop()
            : t("common.no_file");

        return (
          <div className={`flex flex-col gap-1 ${className}`}>
            {label && (
              <label className="text-sm font-medium text-gray-700">
                {t(label)}
                {required && <span className="text-red-500 ml-1">*</span>}
              </label>
            )}

            <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-white h-11">
              {/* Choose file */}
              <label
                onClick={() => inputRef.current?.click()}
                className={`bg-gray-50 px-4 h-full flex items-center text-gray-600 text-sm font-medium border-r border-gray-200 cursor-pointer
                ${
                  disabled || uploading
                    ? "opacity-50 cursor-not-allowed"
                    : "hover:bg-gray-100"
                }`}
              >
                {uploading ? t("common.uploading") : t("common.choose_file")}
              </label>

              <input
                ref={inputRef}
                type="file"
                accept={accept}
                disabled={disabled || uploading}
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;

                  try {
                    setUploading(true);
                    const fileUrl = await uploadToS3(file);
                    onChange(fileUrl); // valeur finale du form
                  } catch (err) {
                    console.error(err);
                    alert(t("upload_failed") || "Échec de l’upload");
                  } finally {
                    setUploading(false);
                    e.target.value = "";
                  }
                }}
              />

              {/* File name */}
              <div className="flex-grow px-4 text-gray-400 text-sm truncate">
                {fileName}
              </div>

              {/* Upload button décoratif */}
              <div className="bg-gray-50 px-4 h-full flex items-center text-gray-600 text-sm font-medium border-l border-gray-200">
                {t("common.upload")}
              </div>
            </div>
          </div>
        );
      }}
    />
  );
}

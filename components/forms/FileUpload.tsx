import { Controller, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useRef, useState } from "react";
import { X } from "lucide-react";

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
  maxFiles = 5,
  maxSizeMB,
  error,
}: FileUploadProps) {
  const { t } = useTranslation();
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
      const errorData = await res.json().catch(() => ({}));
      console.error("Upload error details:", errorData);
      throw new Error(errorData.details || errorData.error || "Upload failed");
    }

    const data = await res.json();
    return data.fileUrl;
  };

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { value, onChange } }) => {
        // Handle both single file (string) and multiple files (array)
        const files: string[] = multiple
          ? Array.isArray(value)
            ? value
            : value
              ? [value]
              : []
          : [];

        const singleFileName =
          !multiple && typeof value === "string"
            ? value.split("/").pop()
            : null;

        const handleFileChange = async (
          e: React.ChangeEvent<HTMLInputElement>,
        ) => {
          const selectedFiles = e.target.files;
          if (!selectedFiles || selectedFiles.length === 0) return;

          try {
            setUploading(true);

            if (multiple) {
              // Upload multiple files
              const uploadPromises = Array.from(selectedFiles).map((file) =>
                uploadToS3(file),
              );
              const uploadedUrls = await Promise.all(uploadPromises);

              // Add to existing files (up to maxFiles)
              const currentFiles = Array.isArray(value) ? value : [];
              const newFiles = [...currentFiles, ...uploadedUrls].slice(
                0,
                maxFiles,
              );
              onChange(newFiles);
            } else {
              // Upload single file
              const fileUrl = await uploadToS3(selectedFiles[0]);
              onChange(fileUrl);
            }
          } catch (err) {
            console.error(err);
            alert(t("upload_failed") || "Échec de l'upload");
          } finally {
            setUploading(false);
            e.target.value = "";
          }
        };

        const removeFile = (index: number) => {
          if (multiple && Array.isArray(value)) {
            const newFiles = value.filter((_, i) => i !== index);
            onChange(newFiles);
          }
        };

        return (
          <div className={`flex flex-col gap-2 ${className}`}>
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
                multiple={multiple}
                disabled={disabled || uploading}
                className="hidden"
                onChange={handleFileChange}
              />

              {/* File name (single file mode) */}
              {!multiple && (
                <div className="flex-grow px-4 text-gray-400 text-sm truncate">
                  {singleFileName || t("common.no_file")}
                </div>
              )}

              {/* Multiple files indicator */}
              {multiple && (
                <div className="flex-grow px-4 text-gray-400 text-sm truncate">
                  {files.length > 0
                    ? `${files.length} fichier(s) sélectionné(s)`
                    : t("common.no_file")}
                </div>
              )}

              {/* Upload button */}
              {/* <div className="bg-gray-50 px-4 h-full flex items-center text-gray-600 text-sm font-medium border-l border-gray-200">
                {t("common.upload")}
              </div> */}
            </div>

            {/* Display uploaded files (multiple mode) */}
            {multiple && files.length > 0 && (
              <div className="space-y-2">
                {files.map((fileUrl, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-lg border border-gray-200"
                  >
                    <span className="text-sm text-gray-700 truncate flex-1">
                      {fileUrl.split("/").pop()}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      className="ml-2 p-1 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {error && <p className="text-red-500 text-sm">{error.message}</p>}
          </div>
        );
      }}
    />
  );
}

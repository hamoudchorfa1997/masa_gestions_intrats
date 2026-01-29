import { Controller, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  useRef,
  useState,
  useImperativeHandle,
  forwardRef,
  useCallback,
} from "react";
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

export type FileUploadRef = {
  uploadPendingFiles: () => Promise<void>;
};

export const FileUpload = forwardRef<FileUploadRef, FileUploadProps>(
  function FileUploadComponent(
    {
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
    }: FileUploadProps,
    ref,
  ) {
    const { t } = useTranslation();
    const formContext = useFormContext();
    const inputRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);
    const [pendingFiles, setPendingFiles] = useState<File[]>([]);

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
        throw new Error(
          errorData.details || errorData.error || "Upload failed",
        );
      }

      const data = await res.json();
      return data.fileUrl;
    };

    // Expose uploadPendingFiles function via ref
    useImperativeHandle(
      ref,
      () => ({
        uploadPendingFiles: async () => {
          if (pendingFiles.length === 0) return;

          try {
            setUploading(true);

            if (multiple) {
              // Upload multiple files
              const uploadPromises = pendingFiles.map((file) =>
                uploadToS3(file),
              );
              const uploadedUrls = await Promise.all(uploadPromises);

              // Update the form field value with uploaded URLs
              if (formContext) {
                formContext.setValue(name, uploadedUrls);
              }
            } else if (pendingFiles.length > 0) {
              // Upload single file (take the first one)
              const fileUrl = await uploadToS3(pendingFiles[0]);
              if (formContext) {
                formContext.setValue(name, fileUrl);
              }
            }

            // Clear pending files after upload
            setPendingFiles([]);
          } catch (err) {
            console.error(err);
            alert(t("upload_failed") || "Échec de l'upload");
            throw err;
          } finally {
            setUploading(false);
          }
        },
      }),
      [pendingFiles, multiple, name, formContext, t],
    );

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

          const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const selectedFiles = e.target.files;
            if (!selectedFiles || selectedFiles.length === 0) return;

            // Store files locally without uploading yet
            const newPendingFiles = Array.from(selectedFiles);

            if (multiple) {
              // Add to existing pending files (up to maxFiles)
              const combined = [...pendingFiles, ...newPendingFiles].slice(
                0,
                maxFiles,
              );
              setPendingFiles(combined);
            } else {
              // Single file mode: replace with the new file
              setPendingFiles([newPendingFiles[0]]);
            }

            e.target.value = "";
          };

          const removeFile = (index: number) => {
            const newFiles = pendingFiles.filter((_, i) => i !== index);
            setPendingFiles(newFiles);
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
                }`}>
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
                    {pendingFiles.length > 0 || files.length > 0
                      ? `${pendingFiles.length + files.length} fichier(s) sélectionné(s)`
                      : t("common.no_file")}
                  </div>
                )}

                {/* Upload button */}
                {/* <div className="bg-gray-50 px-4 h-full flex items-center text-gray-600 text-sm font-medium border-l border-gray-200">
                {t("common.upload")}
              </div> */}
              </div>

              {/* Display pending and uploaded files (multiple mode) */}
              {multiple && (pendingFiles.length > 0 || files.length > 0) && (
                <div className="space-y-2">
                  {/* Pending files */}
                  {pendingFiles.map((file, index) => (
                    <div
                      key={`pending-${index}`}
                      className="flex items-center justify-between bg-yellow-50 px-3 py-2 rounded-lg border border-yellow-200">
                      <span className="text-sm text-gray-700 truncate flex-1">
                        {file.name}
                        <span className="text-xs text-yellow-600 ml-2">
                          {uploading ? "(uploading...)" : "(pending)"}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        disabled={uploading}
                        className="ml-2 p-1 text-gray-400 hover:text-red-500 transition-colors disabled:opacity-50">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  {/* Uploaded files */}
                  {files.map((fileUrl, index) => (
                    <div
                      key={`uploaded-${index}`}
                      className="flex items-center justify-between bg-green-50 px-3 py-2 rounded-lg border border-green-200">
                      <span className="text-sm text-gray-700 truncate flex-1">
                        {fileUrl.split("/").pop()}
                        <span className="text-xs text-green-600 ml-2">
                          (uploaded)
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFile(index + pendingFiles.length)}
                        className="ml-2 p-1 text-gray-400 hover:text-red-500 transition-colors">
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
  },
);

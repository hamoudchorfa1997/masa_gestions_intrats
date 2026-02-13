import { Controller, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  useRef,
  useState,
  useImperativeHandle,
  forwardRef,
  useCallback,
  useEffect,
} from "react";
import { X, Eye } from "lucide-react";
import { FilePreviewViewer } from "@/components/media/FilePreviewViewer";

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
    const [dragActive, setDragActive] = useState(false);
    const [previewFile, setPreviewFile] = useState<{
      type: "pending" | "uploaded";
      data: File | string;
      name: string;
      mimeType?: string;
    } | null>(null);

    useEffect(() => {
      const handleWindowDragOver = (e: DragEvent) => e.preventDefault();
      const handleWindowDrop = (e: DragEvent) => e.preventDefault();

      window.addEventListener("dragover", handleWindowDragOver);
      window.addEventListener("drop", handleWindowDrop);

      return () => {
        window.removeEventListener("dragover", handleWindowDragOver);
        window.removeEventListener("drop", handleWindowDrop);
      };
    }, []);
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
            : typeof value === "string" && value.length > 0
              ? [value]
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
              // Set placeholder value for validation
              onChange(combined.map((f) => f.name));
            } else {
              // Single file mode: replace with the new file
              setPendingFiles([newPendingFiles[0]]);
              // Set placeholder value for validation
              onChange(newPendingFiles[0].name);
            }

            e.target.value = "";
            setDragActive(false);
          };

          // const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
          //   e.preventDefault();
          //   e.stopPropagation();
          //   if (e.type === "dragenter" || e.type === "dragover") {
          //     setDragActive(true);
          //   } else if (e.type === "dragleave") {
          //     setDragActive(false);
          //   }
          // };

          // const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
          //   e.preventDefault();
          //   e.stopPropagation();
          //   setDragActive(false);

          //   const droppedFiles = e.dataTransfer?.files;
          //   if (!droppedFiles || droppedFiles.length === 0) return;

          //   const newPendingFiles = Array.from(droppedFiles);

          //   if (multiple) {
          //     const combined = [...pendingFiles, ...newPendingFiles].slice(
          //       0,
          //       maxFiles,
          //     );
          //     setPendingFiles(combined);
          //     // Set placeholder value for validation
          //     onChange(combined.map((f) => f.name));
          //   } else {
          //     setPendingFiles([newPendingFiles[0]]);
          //     // Set placeholder value for validation
          //     onChange(newPendingFiles[0].name);
          //   }
          // };
          const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
            e.preventDefault();
            e.stopPropagation();
            if (e.type === "dragenter" || e.type === "dragover") {
              setDragActive(true);
            } else if (e.type === "dragleave") {
              setDragActive(false);
            }
          };

          const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
            e.preventDefault();
            e.stopPropagation();
            setDragActive(false);

            const droppedFiles = e.dataTransfer?.files;
            if (!droppedFiles || droppedFiles.length === 0) return;

            const newPendingFiles = Array.from(droppedFiles);

            if (multiple) {
              const combined = [...pendingFiles, ...newPendingFiles].slice(
                0,
                maxFiles,
              );
              setPendingFiles(combined);
              onChange(combined.map((f) => f.name));
            } else {
              setPendingFiles([newPendingFiles[0]]);
              onChange(newPendingFiles[0].name);
            }
          };

          const removeFile = (index: number) => {
            // Determine if we're removing a pending file or an uploaded file
            if (index < pendingFiles.length) {
              // Remove pending file
              const newPendingFiles = pendingFiles.filter(
                (_, i) => i !== index,
              );
              setPendingFiles(newPendingFiles);

              // Update form value
              if (multiple) {
                const currentUploadedFiles = Array.isArray(value)
                  ? value
                  : value
                    ? [value]
                    : [];
                onChange(
                  newPendingFiles.length > 0 || currentUploadedFiles.length > 0
                    ? [
                        ...currentUploadedFiles,
                        ...newPendingFiles.map((f) => f.name),
                      ]
                    : [],
                );
              } else {
                // In single file mode, if we remove the pending file, restore uploaded file or set null
                onChange(files.length > 0 ? files[0] : null);
              }
            } else {
              // Remove uploaded file
              const uploadedFileIndex = index - pendingFiles.length;
              const newUploadedFiles = files.filter(
                (_, i) => i !== uploadedFileIndex,
              );

              // Update form value
              if (multiple) {
                onChange(
                  newUploadedFiles.length > 0 || pendingFiles.length > 0
                    ? [...newUploadedFiles, ...pendingFiles.map((f) => f.name)]
                    : [],
                );
              } else {
                onChange(null);
              }
            }
            setPreviewFile(null);
          };

          return (
            <div className={`flex flex-col gap-4 ${className}`}>
              {label && (
                <label className="text-sm font-medium text-gray-700">
                  {t(label)}
                  {required && <span className="text-red-500 ml-1">*</span>}
                </label>
              )}

              {(pendingFiles.length > 0 || files.length > 0) && (
                <div className="space-y-2">
                  {pendingFiles.map((file, index) => (
                    <div
                      key={`pending-${index}`}
                      className="flex items-center justify-between bg-yellow-50 px-3 py-2 rounded-lg border border-yellow-200"
                    >
                      <span className="text-sm text-gray-700 truncate flex-1">
                        {file.name}
                        <span className="text-xs text-yellow-600 ml-2">
                          {uploading ? t("uploading") : t("pending")}
                        </span>
                      </span>
                      <div className="flex gap-1 ml-2">
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewFile({
                              type: "pending",
                              data: file,
                              name: file.name,
                              mimeType: file.type,
                            })
                          }
                          className="p-1 text-gray-400 hover:text-blue-500 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFile(index)}
                          disabled={uploading}
                          className="p-1 text-gray-400 hover:text-red-500 transition-colors disabled:opacity-50"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {files.map((fileUrl, index) => (
                    <div
                      key={`uploaded-${index}`}
                      className="flex items-center justify-between bg-green-50 px-3 py-2 rounded-lg border border-green-200"
                    >
                      <span className="text-sm text-gray-700 truncate flex-1">
                        {fileUrl.split("/").pop()}
                        <span className="text-xs text-green-600 ml-2">
                          (uploaded)
                        </span>
                      </span>
                      <div className="flex gap-1 ml-2">
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewFile({
                              type: "uploaded",
                              data: fileUrl,
                              name: fileUrl.split("/").pop() || "file",
                            })
                          }
                          className="p-1 text-gray-400 hover:text-blue-500 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            removeFile(index + pendingFiles.length)
                          }
                          className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Drag and Drop Zone */}
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() =>
                  !disabled && !uploading && inputRef.current?.click()
                }
                className={`flex items-center justify-center w-full h-64 transition-colors rounded-lg border-2 border-dashed
    ${
      disabled || uploading
        ? "opacity-50 cursor-not-allowed bg-gray-50 border-gray-200"
        : dragActive
          ? "bg-gray-100 border-blue-500 cursor-pointer"
          : "bg-gray-50 border-gray-300 hover:bg-gray-100 hover:border-gray-400 cursor-pointer"
    }`}
              >
                <div className="flex flex-col items-center justify-center pt-5 pb-6 px-4 pointer-events-none">
                  <svg
                    className="w-8 h-8 mb-4 text-gray-500"
                    aria-hidden="true"
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M15 17h3a3 3 0 0 0 0-6h-.025a5.56 5.56 0 0 0 .025-.5A5.5 5.5 0 0 0 7.207 9.021C7.137 9.017 7.071 9 7 9a4 4 0 1 0 0 8h2.167M12 19v-9m0 0-2 2m2-2 2 2"
                    />
                  </svg>
                  <p className="mb-2 text-sm text-gray-700">
                    <span className="font-semibold">
                      {t("common.choose_file")}
                    </span>{" "}
                    {t("common.or_drag_drop") || "or drag and drop"}
                  </p>
                  <p className="text-xs text-gray-500">
                    {accept || "All file types accepted"}
                  </p>
                </div>
                <input
                  ref={inputRef}
                  id={`dropzone-${name}`}
                  type="file"
                  accept={accept || ""}
                  multiple={multiple}
                  disabled={disabled || uploading}
                  className="hidden"
                  onChange={handleFileChange}
                />
              </div>

              {error && <p className="text-red-500 text-sm">{error.message}</p>}

              {/* File Preview Modal */}
              {previewFile && (
                <FilePreviewViewer
                  file={previewFile.data}
                  fileName={previewFile.name}
                  mimeType={previewFile.mimeType}
                  onClose={() => setPreviewFile(null)}
                />
              )}
            </div>
          );
        }}
      />
    );
  },
);

import React, { useState, useRef } from "react";
import { useTranslation } from "next-i18next";
import { Upload, FileText, AlertCircle, CheckCircle } from "lucide-react";
import { useImportBankTransactions } from "@/lib/api/hooks/useRecouvrements";
import * as XLSX from "xlsx";

interface ImportStepProps {
  onImportComplete: (data: any) => void;
  onNext: () => void;
  campaignId?: string;
}

export const ImportStep: React.FC<ImportStepProps> = ({
  onImportComplete,
  onNext,
  campaignId,
}) => {
  const { t } = useTranslation("common");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const importMutation = useImportBankTransactions();
  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    // Optionnel: changer le style du dropzone
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();

    const droppedFiles = e.dataTransfer?.files;
    if (!droppedFiles || droppedFiles.length === 0) return;

    const selectedFile = droppedFiles[0];
    // Vérifier le type comme dans handleFileSelect
    const isValid =
      selectedFile.type ===
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
      selectedFile.type === "application/vnd.ms-excel" ||
      selectedFile.name.endsWith(".xlsx") ||
      selectedFile.name.endsWith(".xls");

    if (isValid) {
      setFile(selectedFile);
      setError("");
    } else {
      setError(t("recouvrement.import.invalid_file"));
      setFile(null);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const isValid =
        selectedFile.type ===
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
        selectedFile.type === "application/vnd.ms-excel" ||
        selectedFile.name.endsWith(".xlsx") ||
        selectedFile.name.endsWith(".xls");

      if (isValid) {
        setFile(selectedFile);
        setError("");
      } else {
        setError(t("recouvrement.import.invalid_file"));
        setFile(null);
      }
    }
  };

  const handleImport = async () => {
    if (!file) return;

    try {
      const data = await importMutation.mutateAsync(file);
      onImportComplete(data);
    } catch (err: any) {
      setError(err.response?.data?.message || t("recouvrement.import.error"));
    }
  };

  const handleDownloadTemplate = () => {
    // Create Excel template with sample data
    const template = [
      {
        reference: "REF001",
        amount: 50000,
        paidAt: "2024-01-15",
        source: "BANK_TRANSFER",
        invoiceNumber: "INV001",
        label: "Payment for invoice",
      },
      {
        reference: "REF002",
        amount: 75000,
        paidAt: "2024-01-16",
        source: "CASH_DEPOSIT",
        invoiceNumber: "INV002",
        label: "Cash payment",
      },
    ];

    // Create a new workbook
    const workbook = XLSX.utils.book_new();

    // Convert data to worksheet
    const worksheet = XLSX.utils.json_to_sheet(template);

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, "Transactions");

    // Generate Excel file and trigger download
    XLSX.writeFile(workbook, "template_import_transactions.xlsx");
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-medium text-blue-900">
              {t("recouvrement.import.instructions_title")}
            </h3>
            <p className="text-sm text-blue-700 mt-1">
              {t("recouvrement.import.instructions")}
            </p>
            <button
              onClick={handleDownloadTemplate}
              className="text-sm text-blue-600 hover:text-blue-700 underline mt-2"
            >
              {t("recouvrement.import.download_template")}
            </button>
          </div>
        </div>
      </div>

      <div
        className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary transition-colors"
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls"
          onChange={handleFileSelect}
          className="hidden"
        />

        {!file ? (
          <div className="space-y-4">
            <Upload className="w-12 h-12 text-gray-400 mx-auto" />
            <div>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                {t("recouvrement.import.select_file")}
              </button>
              <p className="text-sm text-gray-500 mt-2">
                {t("recouvrement.import.or_drag_drop")}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <FileText className="w-12 h-12 text-primary mx-auto" />
            <div>
              <p className="font-medium text-gray-900">{file.name}</p>
              <p className="text-sm text-gray-500">
                {(file.size / 1024).toFixed(2)} KB
              </p>
            </div>
            <div className="flex gap-2 justify-center">
              <button
                onClick={() => {
                  setFile(null);
                  setError("");
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                {t("common.cancel")}
              </button>
              <button
                onClick={handleImport}
                disabled={importMutation.isPending}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:bg-gray-400 transition-colors"
              >
                {importMutation.isPending
                  ? t("recouvrement.import.importing")
                  : t("recouvrement.import.import")}
              </button>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      )}

      {importMutation.isSuccess && importMutation.data && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
            <div className="flex-1">
              <h4 className="font-medium text-green-900">
                {t("recouvrement.import.success")}
              </h4>
              <div className="mt-2 space-y-1 text-sm text-green-700">
                <p>
                  {t("recouvrement.import.imported")}:{" "}
                  {importMutation.data.imported}
                </p>
                <p>
                  {t("recouvrement.import.duplicates")}:{" "}
                  {importMutation.data.duplicates}
                </p>
                {importMutation.data.errors > 0 && (
                  <p>
                    {t("recouvrement.import.errors")}:{" "}
                    {importMutation.data.errors}
                  </p>
                )}
              </div>
              <button
                onClick={onNext}
                className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
              >
                {t("recouvrement.continue_to_reconciliation")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import { Table } from "@/components/tables";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useReconciliations } from "@/lib/api/hooks/useRecouvrements";
import { useCampagnes } from "@/lib/api/hooks/useCampagnes";
import { format } from "date-fns";
import {
  CheckCircle,
  AlertCircle,
  Clock,
  Filter,
  Eye,
  FileText,
} from "lucide-react";
import { FilePreview } from "@/components/common/FilePreview";

interface HistoriqueRecouvrementProps {
  campaignId?: string;
}

export function HistoriqueRecouvrement({
  campaignId,
}: HistoriqueRecouvrementProps = {}) {
  const { t } = useTranslation();
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedCampaign, setSelectedCampaign] = useState<string>(
    campaignId || "ALL",
  );
  const [page, setPage] = useState(1);
  const limit = 20;
  const [previewFile, setPreviewFile] = useState<{
    url: string;
    name: string;
  } | null>(null);

  // Fetch campaigns for filter
  const { data: campaignsData } = useCampagnes({ page: 1, limit: 100 });
  const campaigns = campaignsData?.data || [];

  // Fetch reconciliations with filters
  const { data: reconciliationsData, isLoading } = useReconciliations({
    page,
    limit,
    ...(statusFilter !== "ALL" && { status: statusFilter }),
    ...(searchTerm && { search: searchTerm }),
    ...(selectedCampaign !== "ALL" && { campaignId: selectedCampaign }),
  } as any);

  const reconciliations = reconciliationsData?.data || [];
  const pagination = reconciliationsData?.pagination;

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<
      string,
      { bg: string; text: string; icon: React.ReactNode }
    > = {
      MATCHED: {
        bg: "bg-green-100",
        text: "text-green-800",
        icon: <CheckCircle className="w-4 h-4" />,
      },
      UNDERPAID: {
        bg: "bg-orange-100",
        text: "text-orange-800",
        icon: <AlertCircle className="w-4 h-4" />,
      },
      OVERPAID: {
        bg: "bg-yellow-100",
        text: "text-yellow-800",
        icon: <AlertCircle className="w-4 h-4" />,
      },
      PARTIALLY_PAID: {
        bg: "bg-blue-100",
        text: "text-blue-800",
        icon: <Clock className="w-4 h-4" />,
      },
      UNPAID: {
        bg: "bg-red-100",
        text: "text-red-800",
        icon: <Clock className="w-4 h-4" />,
      },
      UNMATCHED_BANK_TRANSACTION: {
        bg: "bg-purple-100",
        text: "text-purple-800",
        icon: <AlertCircle className="w-4 h-4" />,
      },
    };

    const config = statusConfig[status] || {
      bg: "bg-gray-100",
      text: "text-gray-800",
      icon: <AlertCircle className="w-4 h-4" />,
    };

    return (
      <span
        className={`inline-flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-full ${config.bg} ${config.text}`}
      >
        {config.icon}
        {t(`recouvrement.status.${status}`)}
      </span>
    );
  };

  const columns = [
    {
      header: t("recouvrement.invoice_number"),
      accessorKey: "invoiceNumber",
      cell: ({ row }: any) => (
        <div>
          <span className="font-medium text-gray-900">
            {row.original.invoiceNumber || (
              <span className="italic text-gray-500">
                {t("recouvrement.no_invoice")}
              </span>
            )}
          </span>
          {row.original.isValidated && (
            <div className="flex items-center gap-1 text-xs text-green-600 mt-1">
              <CheckCircle className="w-3 h-3" />
              {t("recouvrement.validated")}
            </div>
          )}
        </div>
      ),
    },
    {
      header: t("recouvrement.beneficiary"),
      cell: ({ row }: any) => {
        const sale = row.original.saleId;

        // Case: Unmatched bank transaction (no sale)
        if (!sale) {
          return (
            <div>
              <p className="text-sm italic text-purple-600">
                {t("recouvrement.no_sale")}
              </p>
              {row.original.bankTransactionId?.reference && (
                <p className="text-xs text-gray-500">
                  Réf: {row.original.bankTransactionId.reference}
                </p>
              )}
            </div>
          );
        }

        const beneficiary = sale?.autorisationAchatId?.beneficiaireId;

        return (
          <div>
            <p className="font-medium text-gray-900">
              {beneficiary?.nameFr ||
                beneficiary?.nameAr ||
                t("common.no_data")}
            </p>
            {beneficiary?.phoneNumber && (
              <p className="text-xs text-gray-500">{beneficiary.phoneNumber}</p>
            )}
          </div>
        );
      },
    },
    {
      header: t("recouvrement.expected_amount"),
      accessorKey: "expectedAmount",
      cell: ({ row }: any) => (
        <span className="text-gray-900 font-medium">
          {row.original.expectedAmount?.toLocaleString() || "0"} MRU
        </span>
      ),
    },
    {
      header: t("recouvrement.paid_amount"),
      accessorKey: "paidAmount",
      cell: ({ row }: any) => (
        <span className="text-gray-900 font-medium">
          {row.original.paidAmount?.toLocaleString() || "0"} MRU
        </span>
      ),
    },
    {
      header: t("recouvrement.difference"),
      accessorKey: "difference",
      cell: ({ row }: any) => {
        const diff = row.original.difference || 0;
        const isZero = Math.abs(diff) < 0.01;
        return (
          <span
            className={`font-medium ${
              isZero
                ? "text-green-600"
                : diff < 0
                  ? "text-red-600"
                  : "text-orange-600"
            }`}
          >
            {diff.toLocaleString()} MRU
          </span>
        );
      },
    },
    {
      header: t("recouvrement.status_label"),
      accessorKey: "status",
      cell: ({ row }: any) => getStatusBadge(row.original.status),
    },
    {
      header: t("recouvrement.date"),
      accessorKey: "createdAt",
      cell: ({ row }: any) => (
        <span className="text-sm text-gray-600">
          {row.original.createdAt
            ? format(new Date(row.original.createdAt), "dd/MM/yyyy HH:mm")
            : "-"}
        </span>
      ),
    },
    {
      header: t("recouvrement.comment"),
      accessorKey: "comment",
      cell: ({ row }: any) => (
        <span className="text-sm text-gray-600 max-w-xs truncate block">
          {row.original.comment || "-"}
        </span>
      ),
    },
    {
      header: t("recouvrement.payment_proof") || "Preuve de paiement",
      accessorKey: "paymentProof",
      cell: ({ row }: any) => {
        const bankTransaction = row.original.bankTransactionId;
        const paymentProof = bankTransaction?.paymentProof;

        if (!paymentProof) {
          return (
            <span className="text-xs text-gray-400 italic">
              {t("common.no_file") || "Aucun fichier"}
            </span>
          );
        }

        return (
          <button
            onClick={() =>
              setPreviewFile({
                url: paymentProof,
                name: `Preuve_${row.original.invoiceNumber || "Transaction"}`,
              })
            }
            className="flex items-center gap-2 px-3 py-1.5 text-sm text-primary hover:bg-primary/10 rounded-lg transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span className="hidden sm:inline">
              {t("actions.view") || "Voir"}
            </span>
          </button>
        );
      },
    },
  ];

  // Calculate summary statistics
  const summary = {
    total: pagination?.total || 0,
    matched: reconciliations.filter((r: any) => r.status === "MATCHED").length,
    underpaid: reconciliations.filter((r: any) => r.status === "UNDERPAID")
      .length,
    overpaid: reconciliations.filter((r: any) => r.status === "OVERPAID")
      .length,
    partiallyPaid: reconciliations.filter(
      (r: any) => r.status === "PARTIALLY_PAID",
    ).length,
    unpaid: reconciliations.filter((r: any) => r.status === "UNPAID").length,
    unmatchedTransactions: reconciliations.filter(
      (r: any) => r.status === "UNMATCHED_BANK_TRANSACTION",
    ).length,
  };

  return (
    <div className="space-y-6">
      {/* Summary Statistics */}
      {/* <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {t("recouvrement.summary")}
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="text-center p-4 border border-gray-200 rounded-lg">
            <CheckCircle className="w-6 h-6 text-gray-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{summary.total}</p>
            <p className="text-xs text-gray-600 mt-1">
              {t("recouvrement.total_reconciliations")}
            </p>
          </div>

          <div className="text-center p-4 border border-gray-200 rounded-lg">
            <CheckCircle className="w-6 h-6 text-gray-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {summary.matched}
            </p>
            <p className="text-xs text-gray-600 mt-1">
              {t("recouvrement.status.MATCHED")}
            </p>
          </div>

          <div className="text-center p-4 border border-gray-200 rounded-lg">
            <AlertCircle className="w-6 h-6 text-gray-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {summary.underpaid}
            </p>
            <p className="text-xs text-gray-600 mt-1">
              {t("recouvrement.status.UNDERPAID")}
            </p>
          </div>

          <div className="text-center p-4 border border-gray-200 rounded-lg">
            <AlertCircle className="w-6 h-6 text-gray-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {summary.overpaid}
            </p>
            <p className="text-xs text-gray-600 mt-1">
              {t("recouvrement.status.OVERPAID")}
            </p>
          </div>

          <div className="text-center p-4 border border-gray-200 rounded-lg">
            <Clock className="w-6 h-6 text-gray-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {summary.partiallyPaid}
            </p>
            <p className="text-xs text-gray-600 mt-1">
              {t("recouvrement.status.PARTIALLY_PAID")}
            </p>
          </div>

          <div className="text-center p-4 border border-gray-200 rounded-lg">
            <Clock className="w-6 h-6 text-gray-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{summary.unpaid}</p>
            <p className="text-xs text-gray-600 mt-1">
              {t("recouvrement.status.UNPAID")}
            </p>
          </div>

          <div className="text-center p-4 border border-gray-200 rounded-lg">
            <AlertCircle className="w-6 h-6 text-gray-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {summary.unmatchedTransactions}
            </p>
            <p className="text-xs text-gray-600 mt-1">
              {t("recouvrement.status.UNMATCHED_BANK_TRANSACTION")}
            </p>
          </div>
        </div>
      </div> */}

      {/* Filters */}
      <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-5 h-5 text-gray-600" />
          <h3 className="text-base sm:text-lg font-semibold text-gray-900">
            {t("common.filters")}
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
              {t("recouvrement.search_invoice")}
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              placeholder={t("recouvrement.search_placeholder")}
              className="w-full px-3 sm:px-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
              {t("beneficiaires.agriculturalCampaign") || "Campagne"}
            </label>
            <select
              value={selectedCampaign}
              onChange={(e) => {
                setSelectedCampaign(e.target.value);
                setPage(1);
              }}
              disabled={!!campaignId}
              className="w-full px-3 sm:px-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
            >
              <option value="ALL">
                {t("common.all") || "Toutes les campagnes"}
              </option>
              {campaigns.map((campaign: any) => (
                <option key={campaign._id} value={campaign._id}>
                  {campaign.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
              {t("recouvrement.status_label")}
            </label>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 sm:px-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="ALL">{t("recouvrement.all_status")}</option>
              <option value="MATCHED">
                {t("recouvrement.status.MATCHED")}
              </option>
              <option value="UNDERPAID">
                {t("recouvrement.status.UNDERPAID")}
              </option>
              <option value="OVERPAID">
                {t("recouvrement.status.OVERPAID")}
              </option>
              <option value="PARTIALLY_PAID">
                {t("recouvrement.status.PARTIALLY_PAID")}
              </option>
              <option value="UNPAID">{t("recouvrement.status.UNPAID")}</option>
              <option value="UNMATCHED_BANK_TRANSACTION">
                {t("recouvrement.status.UNMATCHED_BANK_TRANSACTION")}
              </option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <Table
            columns={columns}
            data={reconciliations}
            loading={isLoading}
            isSearchable={false}
            pagination={
              pagination
                ? {
                    page: page,
                    pageSize: limit,
                    total: pagination.total,
                    totalPages: pagination.totalPages,
                  }
                : undefined
            }
            onPageChange={(newPage: number) => setPage(newPage)}
          />
        </div>
      </div>

      {!isLoading && reconciliations.length === 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 sm:p-6 text-center">
          <p className="text-sm sm:text-base text-blue-800">
            {t("recouvrement.no_reconciliations")}
          </p>
        </div>
      )}

      {/* File Preview Modal */}
      {previewFile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setPreviewFile(null)}
        >
          <div
            className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-semibold text-gray-900">
                {previewFile.name}
              </h3>
              <button
                onClick={() => setPreviewFile(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <AlertCircle className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="p-4 overflow-auto max-h-[calc(90vh-80px)]">
              <FilePreview
                fileUrl={previewFile.url}
                fileName={previewFile.name}
                showDownload={true}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

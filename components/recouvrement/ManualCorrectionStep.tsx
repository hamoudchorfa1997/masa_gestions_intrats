import React, { useState, useMemo, useCallback } from "react";
import { useTranslation } from "next-i18next";
import { Search, Save, X, AlertCircle } from "lucide-react";
import { Table } from "@/components/tables";
import {
  useReconciliations,
  useUpdateReconciliation,
} from "@/lib/api/hooks/useRecouvrements";
import EditableCell from "./EditableCell";
import { IReconciliation } from "@/models";

interface ManualCorrectionStepProps {
  onNext: () => void;
  onBack: () => void;
  campaignId?: string;
}

type EditedRow = Partial<Pick<IReconciliation, "paidAmount" | "comment">>;

export const ManualCorrectionStep: React.FC<ManualCorrectionStepProps> = ({
  onNext,
  onBack,
  campaignId,
}) => {
  const { t } = useTranslation("common");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [editedRows, setEditedRows] = useState<Record<string, EditedRow>>({});

  const { data: reconciliationsData, isLoading: loading } = useReconciliations({
    search: searchTerm || undefined,
    ...(statusFilter !== "ALL" && { status: statusFilter }),
    ...(campaignId && { campaignId }),
    isValidated: false,
  } as any);

  const updateMutation = useUpdateReconciliation();

  /**  Data stable pour éviter le re-render des inputs */
  const reconciliations = useMemo(() => {
    return (reconciliationsData?.data || []).map((r: any) => ({
      ...r,
      id: r._id,
    }));
  }, [reconciliationsData]);

  // Cell update (local only)

  const handleCellSave = useCallback(
    (rowId: string, field: "paidAmount" | "comment", value: string) => {
      setEditedRows((prev) => ({
        ...prev,
        [rowId]: {
          ...prev[rowId],
          [field]: field === "paidAmount" ? Number(value) : value,
        },
      }));
    },
    [],
  );

  const handleSaveRow = async (rowId: string) => {
    const original = reconciliations.find((r: any) => r._id === rowId);
    const edited = editedRows[rowId];
    if (!original || !edited) return;

    const paidAmount = edited.paidAmount ?? Number(original.paidAmount ?? 0);
    const expectedAmount = Number(original.expectedAmount ?? 0);

    const difference = paidAmount - expectedAmount;

    let status = original.status;
    if (Math.abs(difference) < 0.01) status = "MATCHED";
    else if (difference < 0) status = "UNDERPAID";
    else if (difference > 0) status = "OVERPAID";

    await updateMutation.mutateAsync({
      id: rowId,
      data: {
        paidAmount,
        difference,
        status,
        comment: edited.comment ?? original.comment,
      },
    });

    setEditedRows((prev) => {
      const { [rowId]: _, ...rest } = prev;
      return rest;
    });
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      MATCHED: "bg-green-100 text-green-800",
      UNDERPAID: "bg-orange-100 text-orange-800",
      OVERPAID: "bg-yellow-100 text-yellow-800",
      PARTIALLY_PAID: "bg-blue-100 text-blue-800",
      UNPAID: "bg-red-100 text-red-800",
      UNMATCHED_BANK_TRANSACTION: "bg-purple-100 text-purple-800",
    };

    return (
      <span
        className={`px-2 py-1 text-xs font-medium rounded-full ${
          colors[status] || "bg-gray-100 text-gray-800"
        }`}
      >
        {t(`recouvrement.status.${status}`)}
      </span>
    );
  };

  const columns = [
    {
      id: "invoiceNumber",
      accessorKey: "invoiceNumber",
      header: t("recouvrement.invoice_number"),
      cell: ({ row }: any) => (
        <span className="font-medium">{row.original.invoiceNumber}</span>
      ),
    },
    {
      id: "expectedAmount",
      accessorKey: "expectedAmount",
      header: t("recouvrement.expected_amount"),
      cell: ({ row }: any) => <span>{row.original.expectedAmount} MRU</span>,
    },
    {
      id: "paidAmount",
      accessorKey: "paidAmount",
      header: t("recouvrement.paid_amount"),
      cell: ({ row, getValue }: any) => {
        const rowId = row.original._id;
        return (
          <EditableCell
            value={String(editedRows[rowId]?.paidAmount ?? getValue() ?? "")}
            hasError={false}
            placeholder="0"
            onSave={(val) => handleCellSave(rowId, "paidAmount", val)}
          />
        );
      },
    },
    {
      id: "difference",
      accessorKey: "difference",
      header: t("recouvrement.difference"),
      cell: ({ row }: any) => {
        const rowId = row.original._id;
        const paid =
          editedRows[rowId]?.paidAmount ?? Number(row.original.paidAmount ?? 0);
        const diff = paid - Number(row.original.expectedAmount ?? 0);

        return (
          <span
            className={`font-medium ${
              Math.abs(diff) < 0.01
                ? "text-green-600"
                : diff < 0
                  ? "text-red-600"
                  : "text-orange-600"
            }`}
          >
            {diff} MRU
          </span>
        );
      },
    },
    {
      id: "status",
      accessorKey: "status",
      header: t("recouvrement.status_header"),
      cell: ({ row }: any) => getStatusBadge(row.original.status),
    },
    {
      id: "comment",
      accessorKey: "comment",
      header: t("recouvrement.comment"),
      cell: ({ row, getValue }: any) => {
        const rowId = row.original._id;
        return (
          <EditableCell
            value={editedRows[rowId]?.comment ?? getValue() ?? ""}
            hasError={false}
            placeholder={t("recouvrement.add_comment")}
            onSave={(val) => handleCellSave(rowId, "comment", val)}
          />
        );
      },
    },
    {
      id: "actions",
      header: t("Actions"),
      cell: ({ row }: any) => {
        const rowId = row.original._id;
        const isDirty = !!editedRows[rowId];

        if (!isDirty) return null;

        return (
          <div className="flex gap-2">
            <button
              onClick={() => handleSaveRow(rowId)}
              className="p-1 text-green-600 hover:bg-green-50 rounded"
            >
              <Save className="w-4 h-4" />
            </button>
            <button
              onClick={() =>
                setEditedRows((p) => {
                  const { [rowId]: _, ...rest } = p;
                  return rest;
                })
              }
              className="p-1 text-gray-600 hover:bg-gray-50 rounded"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      },
    },
  ];

  const paginationData = useMemo(
    () => ({
      page: reconciliationsData?.pagination.page || 1,
      pageSize: reconciliationsData?.pagination.limit || 10,
      total: reconciliationsData?.pagination.total || 0,
      totalPages: reconciliationsData?.pagination.totalPages || 0,
    }),
    [reconciliationsData],
  );

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
        <AlertCircle className="w-5 h-5 text-blue-600" />
        <div>
          <h3 className="font-medium text-blue-900">
            {t("recouvrement.correction.title")}
          </h3>
          <p className="text-sm text-blue-700">
            {t("recouvrement.correction.description")}
          </p>
        </div>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t("recouvrement.search_invoice")}
            className="w-full pl-10 pr-4 py-2 border rounded-lg"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border rounded-lg"
        >
          <option value="ALL">{t("recouvrement.all_status")}</option>
          <option value="MATCHED">{t("recouvrement.status.MATCHED")}</option>
          <option value="UNDERPAID">
            {t("recouvrement.status.UNDERPAID")}
          </option>
          <option value="OVERPAID">{t("recouvrement.status.OVERPAID")}</option>
          
        </select>
      </div>

      <Table
        data={reconciliations}
        columns={columns}
        loading={loading}
        pageSizeOptions={[5, 10, 20, 50]}
        pagination={paginationData}
      />

      <div className="flex gap-3">
        <button onClick={onBack} className="px-4 py-2 border rounded-lg">
          {t("common.back")}
        </button>
        <button
          onClick={onNext}
          className="flex-1 px-4 py-2 bg-primary text-white rounded-lg"
        >
          {t("recouvrement.continue_to_validation")}
        </button>
      </div>
    </div>
  );
};

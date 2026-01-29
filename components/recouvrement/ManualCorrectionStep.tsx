import React, { useState, useEffect } from "react";
import { useTranslation } from "next-i18next";
import { Search, Edit2, Save, X, AlertCircle } from "lucide-react";
import { Table } from "@/components/tables";

interface ManualCorrectionStepProps {
  onNext: () => void;
  onBack: () => void;
}

export const ManualCorrectionStep: React.FC<ManualCorrectionStepProps> = ({
  onNext,
  onBack,
}) => {
  const { t } = useTranslation("common");
  const [reconciliations, setReconciliations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});

  useEffect(() => {
    loadReconciliations();
  }, [statusFilter, searchTerm]);

  const loadReconciliations = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.append("status", statusFilter);
      if (searchTerm) params.append("search", searchTerm);

      const response = await fetch(
        `/api/recouvrement/reconciliation?${params.toString()}`,
      );
      const data = await response.json();
      //   setReconciliations(data.reconciliations || []);
      setReconciliations(
        (data.reconciliations || []).map((r: any) => ({
          ...r,
          id: r._id,
        })),
      );
    } catch (error) {
      console.error("Error loading reconciliations:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (reconciliation: any) => {
    setEditingId(reconciliation._id);
    setEditForm({
      paidAmount: reconciliation.paidAmount,
      status: reconciliation.status,
      comment: reconciliation.comment || "",
    });
  };

  const handleSave = async (id: string) => {
    try {
      const expectedAmount =
        reconciliations.find((r) => r._id === id)?.expectedAmount || 0;
      const difference = editForm.paidAmount - expectedAmount;

      let newStatus = editForm.status;
      if (Math.abs(difference) < 0.01) {
        newStatus = "MATCHED";
      } else if (difference < 0) {
        newStatus = "UNDERPAID";
      } else if (difference > 0) {
        newStatus = "OVERPAID";
      }

      const response = await fetch(`/api/recouvrement/reconciliation/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editForm,
          difference,
          status: newStatus,
        }),
      });

      if (response.ok) {
        setEditingId(null);
        loadReconciliations();
      }
    } catch (error) {
      console.error("Error saving:", error);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditForm({});
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      MATCHED: "bg-green-100 text-green-800",
      UNDERPAID: "bg-orange-100 text-orange-800",
      OVERPAID: "bg-yellow-100 text-yellow-800",
      UNPAID: "bg-red-100 text-red-800",
    };

    return (
      <span
        className={`px-2 py-1 text-xs font-medium rounded-full ${colors[status] || "bg-gray-100 text-gray-800"}`}
      >
        {t(`recouvrement.status.${status}`)}
      </span>
    );
  };

  const columns = [
    {
      id: "invoiceNumber",
      key: "invoiceNumber",
      header: t("recouvrement.invoice_number"),
      cell: (row: any) => (
        <span className="font-medium text-gray-900">
          {row.row.original.invoiceNumber}
        </span>
      ),
    },
    {
      id: "beneficiary",
      key: "beneficiary",
      header: t("recouvrement.beneficiary"),
      cell: (row: any) => (
        <span className="text-gray-700">
          {row.row.original.saleId?.autorisationAchatId?.beneficiaireId
            ?.fullName || "-"}
        </span>
      ),
    },
    {
      id: "expectedAmount",
      key: "expectedAmount",
      header: t("recouvrement.expected_amount"),
      cell: (row: any) => (
        <span className="text-gray-900">
          {row.row.original.expectedAmount} MRU
        </span>
      ),
    },
    {
      id: "paidAmount",
      key: "paidAmount",
      header: t("recouvrement.paid_amount"),
      cell: (row: any) => {
        console.log("ROW paidAmount:", row.row.original.paidAmount);

        return editingId === row.row.original.id ? (
          <input
            type="number"
            value={editForm.paidAmount}
            onChange={(e) =>
              setEditForm({
                ...editForm,
                paidAmount: Number(e.target.value),
              })
            }
            className="w-full px-2 py-1 border rounded"
          />
        ) : (
          <span className="text-gray-900">
            {row.row.original.paidAmount} MRU
          </span>
        );
      },
    },

    {
      id: "difference",
      key: "difference",
      header: t("recouvrement.difference"),
      cell: (row: any) => {
        const diff =
          editingId === row.row.original.id
            ? editForm.paidAmount - row.row.original.expectedAmount
            : row.row.original.difference;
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
      key: "status",
      header: t("recouvrement.status_header"),
      cell: (row: any) => getStatusBadge(row.row.original.status),
    },
    {
      id: "comment",
      key: "comment",
      header: t("recouvrement.comment"),
      cell: (row: any) =>
        editingId === row.row.original.id ? (
          <input
            type="text"
            value={editForm.comment}
            onChange={(e) =>
              setEditForm({ ...editForm, comment: e.target.value })
            }
            placeholder={t("recouvrement.add_comment")}
            className="w-full px-2 py-1 border rounded"
          />
        ) : (
          <span className="text-sm text-gray-600">
            {row.row.original.comment || "-"}
          </span>
        ),
    },
    {
      id: "actions",
      key: "actions",
      header: t("common.actions"),
      cell: (row: any) =>
        editingId === row._id ? (
          <div className="flex gap-2">
            <button
              onClick={() => handleSave(row._id)}
              className="p-1 text-green-600 hover:bg-green-50 rounded"
              title={t("common.save")}
            >
              <Save className="w-4 h-4" />
            </button>
            <button
              onClick={handleCancel}
              className="p-1 text-gray-600 hover:bg-gray-50 rounded"
              title={t("common.cancel")}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => handleEdit(row)}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
            title={t("common.edit")}
          >
            <Edit2 className="w-4 h-4" />
          </button>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-medium text-blue-900">
              {t("recouvrement.correction.title")}
            </h3>
            <p className="text-sm text-blue-700 mt-1">
              {t("recouvrement.correction.description")}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder={t("recouvrement.search_invoice")}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
        >
          <option value="ALL">{t("recouvrement.all_status")}</option>
          <option value="MATCHED">{t("recouvrement.status.MATCHED")}</option>
          <option value="UNDERPAID">
            {t("recouvrement.status.UNDERPAID")}
          </option>
          <option value="OVERPAID">{t("recouvrement.status.OVERPAID")}</option>
          <option value="UNPAID">{t("recouvrement.status.UNPAID")}</option>
        </select>
      </div>

      <div className="bg-white border rounded-lg overflow-hidden">
        <Table
          data={reconciliations}
          columns={columns}
          loading={loading}
          //   getRowId={(row: any) => row._id}
          //   emptyMessage={t("recouvrement.no_reconciliations")}
        />
      </div>

      <div className="flex gap-3">
        <button
          onClick={onBack}
          className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          {t("common.back")}
        </button>
        <button
          onClick={onNext}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex-1"
        >
          {t("recouvrement.continue_to_validation")}
        </button>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from "react";
import { useTranslation } from "next-i18next";
import {
  CheckCircle,
  Clock,
  AlertCircle,
  Calendar,
  MessageSquare,
} from "lucide-react";

interface ValidatePostponeStepProps {
  onBack: () => void;
  onComplete: () => void;
}

export const ValidatePostponeStep: React.FC<ValidatePostponeStepProps> = ({
  onBack,
  onComplete,
}) => {
  const { t } = useTranslation("common");
  const [reconciliations, setReconciliations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [validating, setValidating] = useState(false);
  const [postponing, setPostponing] = useState(false);
  const [postponeComment, setPostponeComment] = useState("");
  const [showPostponeModal, setShowPostponeModal] = useState(false);
  const [summary, setSummary] = useState<any>(null);

  useEffect(() => {
    loadReconciliations();
  }, []);

  const loadReconciliations = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/recouvrement/reconciliation");
      const data = await response.json();
      setReconciliations(data.reconciliations || []);
      calculateSummary(data.reconciliations || []);
    } catch (error) {
      console.error("Error loading reconciliations:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateSummary = (data: any[]) => {
    const summary = {
      total: data.length,
      matched: data.filter((r) => r.status === "MATCHED").length,
      underpaid: data.filter((r) => r.status === "UNDERPAID").length,
      overpaid: data.filter((r) => r.status === "OVERPAID").length,
      unpaid: data.filter((r) => r.status === "UNPAID").length,
      validated: data.filter((r) => r.validatedAt).length,
      totalExpected: data.reduce((sum, r) => sum + r.expectedAmount, 0),
      totalPaid: data.reduce((sum, r) => sum + r.paidAmount, 0),
    };
    setSummary(summary);
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      const validIds = reconciliations
        .filter((r) => !r.validatedAt)
        .map((r) => r._id);
      setSelectedIds(validIds);
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const handleValidate = async () => {
    if (selectedIds.length === 0) return;

    setValidating(true);
    try {
      const response = await fetch(
        "/api/recouvrement/reconciliation/validate",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reconciliationIds: selectedIds }),
        },
      );

      if (response.ok) {
        setSelectedIds([]);
        loadReconciliations();
      }
    } catch (error) {
      console.error("Error validating:", error);
    } finally {
      setValidating(false);
    }
  };

  const handlePostpone = async () => {
    if (selectedIds.length === 0) return;

    setPostponing(true);
    try {
      const response = await fetch(
        "/api/recouvrement/reconciliation/postpone",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            reconciliationIds: selectedIds,
            comment: postponeComment,
          }),
        },
      );

      if (response.ok) {
        setSelectedIds([]);
        setShowPostponeModal(false);
        setPostponeComment("");
        loadReconciliations();
      }
    } catch (error) {
      console.error("Error postponing:", error);
    } finally {
      setPostponing(false);
    }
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

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">
                  {t("recouvrement.total_reconciliations")}
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {summary.total}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-gray-400" />
            </div>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600">
                  {t("recouvrement.status.MATCHED")}
                </p>
                <p className="text-2xl font-bold text-green-900">
                  {summary.matched}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </div>

          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600">
                  {t("recouvrement.needs_attention")}
                </p>
                <p className="text-2xl font-bold text-orange-900">
                  {summary.underpaid + summary.overpaid}
                </p>
              </div>
              <AlertCircle className="w-8 h-8 text-orange-600" />
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600">
                  {t("recouvrement.validated")}
                </p>
                <p className="text-2xl font-bold text-blue-900">
                  {summary.validated}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-blue-600" />
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      {selectedIds.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-blue-900">
              {selectedIds.length} {t("recouvrement.items_selected")}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setShowPostponeModal(true)}
                disabled={postponing}
                className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:bg-gray-400 transition-colors inline-flex items-center gap-2"
              >
                <Clock className="w-4 h-4" />
                {t("recouvrement.postpone")}
              </button>
              <button
                onClick={handleValidate}
                disabled={validating}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-colors inline-flex items-center gap-2"
              >
                <CheckCircle className="w-4 h-4" />
                {t("recouvrement.validate")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reconciliations Table */}
      <div className="bg-white border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={
                      selectedIds.length > 0 &&
                      selectedIds.length ===
                        reconciliations.filter((r) => !r.validatedAt).length
                    }
                    onChange={handleSelectAll}
                    className="rounded border-gray-300"
                  />
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  {t("recouvrement.invoice_number")}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  {t("recouvrement.beneficiary")}
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {t("recouvrement.expected_amount")}
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {t("recouvrement.paid_amount")}
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {t("recouvrement.difference")}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  {t("recouvrement.status_label")}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  {t("recouvrement.comment")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-8 text-center text-gray-500"
                  >
                    {t("common.loading")}
                  </td>
                </tr>
              ) : reconciliations.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-8 text-center text-gray-500"
                  >
                    {t("recouvrement.no_reconciliations")}
                  </td>
                </tr>
              ) : (
                reconciliations.map((rec) => (
                  <tr
                    key={rec._id}
                    className={`hover:bg-gray-50 ${rec.validatedAt ? "opacity-50" : ""}`}
                  >
                    <td className="px-4 py-3">
                      {!rec.validatedAt && (
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(rec._id)}
                          onChange={() => handleSelectOne(rec._id)}
                          className="rounded border-gray-300"
                        />
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-gray-900">
                        {rec.invoiceNumber}
                      </span>
                      {rec.validatedAt && (
                        <div className="flex items-center gap-1 text-xs text-green-600 mt-1">
                          <CheckCircle className="w-3 h-3" />
                          {t("recouvrement.validated")}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {rec.saleId?.autorisationAchatId?.beneficiaireId
                        ?.fullName || "-"}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-900">
                      {rec.expectedAmount.toLocaleString()} MRU
                    </td>
                    <td className="px-4 py-3 text-right text-gray-900">
                      {rec.paidAmount.toLocaleString()} MRU
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span
                        className={`font-medium ${
                          Math.abs(rec.difference) < 0.01
                            ? "text-green-600"
                            : rec.difference < 0
                              ? "text-red-600"
                              : "text-orange-600"
                        }`}
                      >
                        {rec.difference.toLocaleString()} MRU
                      </span>
                    </td>
                    <td className="px-4 py-3">{getStatusBadge(rec.status)}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {rec.comment || "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Postpone Modal */}
      {showPostponeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <Clock className="w-6 h-6 text-orange-600" />
              <h3 className="text-lg font-semibold text-gray-900">
                {t("recouvrement.postpone_title")}
              </h3>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              {t("recouvrement.postpone_description")}
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t("recouvrement.comment")} ({t("common.optional")})
              </label>
              <textarea
                value={postponeComment}
                onChange={(e) => setPostponeComment(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
                placeholder={t("recouvrement.postpone_placeholder")}
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowPostponeModal(false);
                  setPostponeComment("");
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                {t("common.cancel")}
              </button>
              <button
                onClick={handlePostpone}
                disabled={postponing}
                className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:bg-gray-400"
              >
                {postponing
                  ? t("common.saving")
                  : t("recouvrement.confirm_postpone")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex gap-3">
        <button
          onClick={onBack}
          className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          {t("common.back")}
        </button>
        <button
          onClick={onComplete}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex-1"
        >
          {t("recouvrement.complete_workflow")}
        </button>
      </div>
    </div>
  );
};

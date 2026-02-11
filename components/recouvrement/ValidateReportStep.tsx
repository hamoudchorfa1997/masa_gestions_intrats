import React, { useState, useEffect } from "react";
import { useTranslation } from "next-i18next";
import {
  CheckCircle,
  Clock,
  AlertCircle,
  Calendar,
  MessageSquare,
} from "lucide-react";
import {
  useReconciliations,
  useValidateReconciliations,
  usePostponeReconciliations,
} from "@/lib/api/hooks/useRecouvrements";
import Loader from "../layout/Loader";

interface ValidateReportStepProps {
  onBack: () => void;
  onComplete: () => void;
  campaignId?: string;
}

export const ValidateReportStep: React.FC<ValidateReportStepProps> = ({
  onBack,
  onComplete,
  campaignId,
}) => {
  const { t } = useTranslation("common");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [reportComment, setReportComment] = useState("");
  const [showReportModal, setShowReportModal] = useState(false);
  const [summary, setSummary] = useState<any>(null);

  const { data: reconciliationsData, isLoading: loading } = useReconciliations({
    ...(campaignId && { campaignId }),
  } as any);
  const validateMutation = useValidateReconciliations();
  const postponeMutation = usePostponeReconciliations();

  const reconciliations = reconciliationsData?.data || [];

  useEffect(() => {
    if (reconciliations.length > 0) {
      calculateSummary(reconciliations);
    }
  }, [reconciliations]);

  const calculateSummary = (data: any[]) => {
    const summary = {
      total: data.length,
      matched: data.filter((r) => r.status === "MATCHED").length,
      underpaid: data.filter((r) => r.status === "UNDERPAID").length,
      overpaid: data.filter((r) => r.status === "OVERPAID").length,
      unpaid: data.filter((r) => r.status === "UNPAID").length,
      validated: data.filter((r) => r.isValidated).length,
      totalExpected: data.reduce((sum, r) => sum + r.expectedAmount, 0),
      totalPaid: data.reduce((sum, r) => sum + r.paidAmount, 0),
    };
    setSummary(summary);
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      const validIds = reconciliations
        .filter((r: any) => !r.isValidated)
        .map((r: any) => String(r._id));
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

    try {
      await validateMutation.mutateAsync(selectedIds);
      setSelectedIds([]);
    } catch (error) {
      console.error("Error validating:", error);
    }
  };

  const handleReport = async () => {
    if (selectedIds.length === 0) return;

    try {
      await postponeMutation.mutateAsync({
        ids: selectedIds,
        comment: reportComment,
      });
      setShowReportModal(false);
      setReportComment("");
      setSelectedIds([]);
    } catch (error) {
      console.error("Error postponing:", error);
    }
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
                onClick={() => setShowReportModal(true)}
                className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:bg-gray-400 transition-colors inline-flex items-center gap-2"
              >
                <Clock className="w-4 h-4" />
                {t("recouvrement.report")}
              </button>
              <button
                onClick={handleValidate}
                disabled={validateMutation.isPending}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:bg-gray-400 transition-colors inline-flex items-center gap-2"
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
                        reconciliations.filter((r: any) => !r.isValidated)
                          .length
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
                    <Loader />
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
                reconciliations.map((rec: any) => (
                  <tr
                    key={String(rec._id)}
                    className={`hover:bg-gray-50 ${rec.isValidated ? "opacity-50" : ""}`}
                  >
                    <td className="px-4 py-3">
                      {!rec.isValidated && (
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(String(rec._id))}
                          onChange={() => handleSelectOne(String(rec._id))}
                          className="rounded border-gray-300"
                        />
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-gray-900">
                        {rec.invoiceNumber}
                      </span>
                      {rec.isValidated && (
                        <div className="flex items-center gap-1 text-xs text-green-600 mt-1">
                          <CheckCircle className="w-3 h-3" />
                          {t("recouvrement.validated")}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {rec.saleId?.autorisationAchatId?.beneficiaireId
                        ?.nameFr ||
                        rec.saleId?.autorisationAchatId?.beneficiaireId
                          ?.nameAr ||
                        "-"}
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

      {/* Report Modal */}
      {showReportModal && (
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
                value={reportComment}
                onChange={(e) => setReportComment(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
                placeholder={t("recouvrement.report_placeholder")}
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowReportModal(false);
                  setReportComment("");
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                {t("common.cancel")}
              </button>
              <button
                onClick={handleReport}
                className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:bg-gray-400"
              >
                {t("recouvrement.confirm_report")}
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
          className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 flex-1"
        >
          {t("recouvrement.complete_workflow")}
        </button>
      </div>
    </div>
  );
};

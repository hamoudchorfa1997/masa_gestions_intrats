import React, { useState, useEffect } from "react";
import { useTranslation } from "next-i18next";
import { Play, AlertCircle, CheckCircle, Loader } from "lucide-react";

interface AutoReconciliationStepProps {
  onReconciliationComplete: (data: any) => void;
  onNext: () => void;
  onBack: () => void;
}

export const AutoReconciliationStep: React.FC<AutoReconciliationStepProps> = ({
  onReconciliationComplete,
  onNext,
  onBack,
}) => {
  const { t } = useTranslation("common");
  const [reconciling, setReconciling] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string>("");

  const handleAutoReconciliation = async () => {
    setReconciling(true);
    setError("");

    try {
      const response = await fetch("/api/recouvrement/reconciliation/auto", {
        method: "POST",
      });

      const data = await response.json();

      if (response.ok) {
        setResult(data);
        onReconciliationComplete(data);
      } else {
        setError(data.message || t("recouvrement.reconciliation.error"));
      }
    } catch (err: any) {
      setError(err.message || t("recouvrement.reconciliation.error"));
    } finally {
      setReconciling(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-medium text-blue-900">
              {t("recouvrement.reconciliation.auto_title")}
            </h3>
            <p className="text-sm text-blue-700 mt-1">
              {t("recouvrement.reconciliation.auto_description")}
            </p>
            <ul className="list-disc list-inside text-sm text-blue-700 mt-2 space-y-1">
              <li>{t("recouvrement.reconciliation.match_invoice")}</li>
              <li>{t("recouvrement.reconciliation.match_amount_date")}</li>
              <li>{t("recouvrement.reconciliation.calculate_differences")}</li>
            </ul>
          </div>
        </div>
      </div>

      {!result && !reconciling && (
        <div className="text-center py-8">
          <button
            onClick={handleAutoReconciliation}
            disabled={reconciling}
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-colors inline-flex items-center gap-2"
          >
            <Play className="w-5 h-5" />
            {t("recouvrement.reconciliation.start_auto")}
          </button>
        </div>
      )}

      {reconciling && (
        <div className="text-center py-12">
          <Loader className="w-12 h-12 text-green-600 mx-auto animate-spin" />
          <p className="text-gray-600 mt-4">
            {t("recouvrement.reconciliation.processing")}
          </p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      )}

      {result && (
        <div className="space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
              <div className="flex-1">
                <h4 className="font-medium text-green-900">
                  {t("recouvrement.reconciliation.success")}
                </h4>
                <div className="mt-2 text-sm text-green-700">
                  <p>
                    {t("recouvrement.reconciliation.matched")}: {result.matched}
                  </p>
                  {result.unmatched > 0 && (
                    <p>
                      {t("recouvrement.reconciliation.unmatched")}:{" "}
                      {result.unmatched}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {result.details?.matched?.length > 0 && (
            <div className="bg-white border rounded-lg overflow-hidden">
              <div className="px-4 py-3 bg-gray-50 border-b">
                <h4 className="font-medium text-gray-900">
                  {t("recouvrement.reconciliation.matched_items")}
                </h4>
              </div>
              <div className="divide-y max-h-64 overflow-auto">
                {result.details.matched.map((item: any, index: number) => (
                  <div key={index} className="px-4 py-3 hover:bg-gray-50">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-gray-900">
                          {item.invoiceNumber}
                        </p>
                        <p className="text-sm text-gray-500">
                          {t("recouvrement.reconciliation.status")}:{" "}
                          <span
                            className={`font-medium ${
                              item.status === "MATCHED"
                                ? "text-green-600"
                                : item.status === "UNDERPAID"
                                  ? "text-orange-600"
                                  : "text-red-600"
                            }`}
                          >
                            {t(`recouvrement.status.${item.status}`)}
                          </span>
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500">
                          {t("recouvrement.reconciliation.expected")}:{" "}
                          {item.expectedAmount.toLocaleString()} MRU
                        </p>
                        <p className="text-sm text-gray-500">
                          {t("recouvrement.reconciliation.paid")}:{" "}
                          {item.paidAmount.toLocaleString()} MRU
                        </p>
                        {item.difference !== 0 && (
                          <p
                            className={`text-sm font-medium ${
                              item.difference > 0
                                ? "text-orange-600"
                                : "text-red-600"
                            }`}
                          >
                            {t("recouvrement.reconciliation.difference")}:{" "}
                            {item.difference.toLocaleString()} MRU
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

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
              {t("recouvrement.reconciliation.continue_to_correction")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

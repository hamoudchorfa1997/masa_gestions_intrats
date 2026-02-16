import React from "react";
import { useTranslation } from "react-i18next";
import { Check, Clock, X, Circle } from "lucide-react";
import {
  LETTER_OF_CREDIT_STATUS,
  LetterOfCreditStatus,
} from "@/constants/status";
import { format } from "date-fns";
import { fr, arDZ } from "date-fns/locale";

interface TimelineStep {
  status: LetterOfCreditStatus;
  label: string;
  description: string;
}

interface LCTimelineProps {
  currentStatus: LetterOfCreditStatus;
  statusHistory: Array<{
    status: LetterOfCreditStatus;
    changedAt: Date;
    changedBy?: { name?: string };
    notes?: string;
  }>;
}

export const LCTimeline: React.FC<LCTimelineProps> = ({
  currentStatus,
  statusHistory,
}) => {
  const { t, i18n } = useTranslation("common");
  const isRTL = i18n.language === "ar";

  const timelineSteps: TimelineStep[] = [
    {
      status: LETTER_OF_CREDIT_STATUS.INITIAL,
      label: t("lettreCredit.status.initial"),
      description: t("lettreCredit.timeline.initial_desc"),
    },
    {
      status: LETTER_OF_CREDIT_STATUS.SENT_TO_MFP,
      label: t("lettreCredit.status.sent_to_mfp"),
      description: t("lettreCredit.timeline.sent_to_mfp_desc"),
    },
    {
      status: LETTER_OF_CREDIT_STATUS.APPROVED_MF,
      label: t("lettreCredit.status.approved_mf"),
      description: t("lettreCredit.timeline.approved_mf_desc"),
    },
    {
      status: LETTER_OF_CREDIT_STATUS.LC_SENT_TO_BCM,
      label: t("lettreCredit.status.lc_sent_to_bcm"),
      description: t("lettreCredit.timeline.lc_sent_to_bcm_desc"),
    },
    {
      status: LETTER_OF_CREDIT_STATUS.LC_CONFIRMED,
      label: t("lettreCredit.status.lc_confirmed"),
      description: t("lettreCredit.timeline.lc_confirmed_desc"),
    },
    {
      status: LETTER_OF_CREDIT_STATUS.CHARGED,
      label: t("lettreCredit.status.charged"),
      description: t("lettreCredit.timeline.charged_desc"),
    },
    {
      status: LETTER_OF_CREDIT_STATUS.READY_FOR_RECEPTION,
      label: t("lettreCredit.status.ready_for_reception"),
      description: t("lettreCredit.timeline.ready_for_reception_desc"),
    },
  ];

  const getStepStatus = (stepStatus: LetterOfCreditStatus) => {
    if (stepStatus === LETTER_OF_CREDIT_STATUS.REJECTED_MF) {
      return "rejected";
    }

    const stepIndex = timelineSteps.findIndex((s) => s.status === stepStatus);
    const currentIndex = timelineSteps.findIndex(
      (s) => s.status === currentStatus,
    );

    if (currentStatus === LETTER_OF_CREDIT_STATUS.REJECTED_MF) {
      return stepIndex <= 1 ? "completed" : "pending";
    }

    if (stepIndex < currentIndex) return "completed";
    if (stepIndex === currentIndex) return "current";
    return "pending";
  };

  const getStatusInfo = (status: LetterOfCreditStatus) => {
    return statusHistory.find((h) => h.status === status);
  };

  const getStepIcon = (status: LetterOfCreditStatus) => {
    const stepStatus = getStepStatus(status);

    switch (stepStatus) {
      case "completed":
        return (
          <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center text-white">
            <Check className="w-5 h-5" />
          </div>
        );
      case "current":
        return (
          <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white animate-pulse">
            <Clock className="w-5 h-5" />
          </div>
        );
      case "rejected":
        return (
          <div className="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center text-white">
            <X className="w-5 h-5" />
          </div>
        );
      default:
        return (
          <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-gray-500">
            <Circle className="w-5 h-5" />
          </div>
        );
    }
  };

  const getConnectorClass = (index: number) => {
    const currentIndex = timelineSteps.findIndex(
      (s) => s.status === currentStatus,
    );
    if (currentStatus === LETTER_OF_CREDIT_STATUS.REJECTED_MF) {
      return "bg-red-300";
    }
    return index < currentIndex ? "bg-green-500" : "bg-gray-300";
  };

  // Handle rejected status
  if (currentStatus === LETTER_OF_CREDIT_STATUS.REJECTED_MF) {
    const rejectedInfo = getStatusInfo(LETTER_OF_CREDIT_STATUS.REJECTED_MF);
    return (
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">
          {t("lettreCredit.timeline.title")}
        </h3>
        <div className="space-y-4">
          {/* Show only initial steps */}
          {timelineSteps.slice(0, 2).map((step, index) => {
            const info = getStatusInfo(step.status);
            const stepStatus = getStepStatus(step.status);

            return (
              <div key={step.status} className="flex gap-4">
                <div className="flex flex-col items-center">
                  {getStepIcon(step.status)}
                  {index < 1 && (
                    <div className={`w-0.5 h-16 ${getConnectorClass(index)}`} />
                  )}
                </div>
                <div className="flex-1 pb-8">
                  <div
                    className={`font-medium ${stepStatus === "completed" ? "text-gray-900" : "text-gray-500"}`}
                  >
                    {step.label}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    {step.description}
                  </div>
                  {info && (
                    <div className="text-xs text-gray-500 mt-2">
                      {format(new Date(info.changedAt), "PPp", {
                        locale: i18n.language === "ar" ? arDZ : fr,
                      })}
                      {info.changedBy?.name && ` • ${info.changedBy.name}`}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Rejected status */}
          <div className="flex gap-4">
            <div className="flex flex-col items-center">
              {getStepIcon(LETTER_OF_CREDIT_STATUS.REJECTED_MF)}
            </div>
            <div className="flex-1">
              <div className="font-medium text-red-600">
                {t("lettreCredit.status.rejected_mf")}
              </div>
              <div className="text-sm text-gray-600 mt-1">
                {t("lettreCredit.timeline.rejected_mf_desc")}
              </div>
              {rejectedInfo && (
                <>
                  <div className="text-xs text-gray-500 mt-2">
                    {format(new Date(rejectedInfo.changedAt), "PPp", {
                      locale: i18n.language === "ar" ? arDZ : fr,
                    })}
                    {rejectedInfo.changedBy?.name &&
                      ` • ${rejectedInfo.changedBy.name}`}
                  </div>
                  {rejectedInfo.notes && (
                    <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-800">
                      <span className="font-medium">{t("common.notes")}: </span>
                      {rejectedInfo.notes}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">
        {t("lettreCredit.timeline.title")}
      </h3>

      {/* Desktop Timeline */}
      <div className="hidden md:block">
        <div className="space-y-4">
          {timelineSteps.map((step, index) => {
            const info = getStatusInfo(step.status);
            const stepStatus = getStepStatus(step.status);

            return (
              <div key={step.status} className="flex gap-4">
                <div className="flex flex-col items-center">
                  {getStepIcon(step.status)}
                  {index < timelineSteps.length - 1 && (
                    <div className={`w-0.5 h-16 ${getConnectorClass(index)}`} />
                  )}
                </div>

                <div className="flex-1 pb-8">
                  <div
                    className={`font-medium ${
                      stepStatus === "completed" || stepStatus === "current"
                        ? "text-gray-900"
                        : "text-gray-500"
                    }`}
                  >
                    {step.label}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    {step.description}
                  </div>
                  {info && (
                    <>
                      <div className="text-xs text-gray-500 mt-2">
                        {format(new Date(info.changedAt), "PPp", {
                          locale: i18n.language === "ar" ? arDZ : fr,
                        })}
                        {info.changedBy?.name && ` • ${info.changedBy.name}`}
                      </div>
                      {info.notes && (
                        <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded text-sm text-blue-800">
                          <span className="font-medium">
                            {t("common.notes")}:{" "}
                          </span>
                          {info.notes}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile Timeline */}
      <div className="md:hidden space-y-3">
        {timelineSteps.map((step, index) => {
          const info = getStatusInfo(step.status);
          const stepStatus = getStepStatus(step.status);

          return (
            <div
              key={step.status}
              className={`p-4 rounded-lg border ${
                stepStatus === "completed"
                  ? "bg-green-50 border-green-200"
                  : stepStatus === "current"
                    ? "bg-blue-50 border-blue-200"
                    : "bg-gray-50 border-gray-200"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0">{getStepIcon(step.status)}</div>
                <div className="flex-1 min-w-0">
                  <div
                    className={`font-medium text-sm ${
                      stepStatus === "completed" || stepStatus === "current"
                        ? "text-gray-900"
                        : "text-gray-500"
                    }`}
                  >
                    {step.label}
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    {step.description}
                  </div>
                  {info && (
                    <>
                      <div className="text-xs text-gray-500 mt-2">
                        {format(new Date(info.changedAt), "Pp", {
                          locale: i18n.language === "ar" ? arDZ : fr,
                        })}
                        {info.changedBy?.name && (
                          <div className="mt-1">{info.changedBy.name}</div>
                        )}
                      </div>
                      {info.notes && (
                        <div className="mt-2 p-2 bg-white rounded text-xs">
                          <span className="font-medium">
                            {t("common.notes")}:{" "}
                          </span>
                          {info.notes}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

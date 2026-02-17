import { format } from "date-fns";
import { useTranslation } from "react-i18next";
import { Clock, User, Activity } from "lucide-react";

interface WorkflowHistoryItem {
  status: string;
  changedAt: Date | string;
  changedBy?: {
    _id: string;
    name?: string;
    email?: string;
  };
  entityId: string;
  entityType: string;
}

interface WorkflowDetailsProps {
  currentStatus: string;
  workflowHistory?: WorkflowHistoryItem[];
  className?: string;
}

export function WorkflowDetails({
  currentStatus,
  workflowHistory = [],
  className = "",
}: WorkflowDetailsProps) {
  const { t } = useTranslation();

  const getStatusColor = (status: string) => {
    const statusUpper = status.toUpperCase();
    if (
      statusUpper.includes("APPROVED") ||
      statusUpper.includes("CONFIRMED") ||
      statusUpper.includes("SIGNED")
    ) {
      return "bg-green-100 text-green-800 border-green-200";
    }
    if (
      statusUpper.includes("SENT") ||
      statusUpper.includes("OPENED") ||
      statusUpper.includes("INVITED")
    ) {
      return "bg-blue-100 text-blue-800 border-blue-200";
    }
    if (statusUpper.includes("DRAFT")) {
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    }
    if (statusUpper.includes("REJECTED") || statusUpper.includes("CLOSED")) {
      return "bg-red-100 text-red-800 border-red-200";
    }
    return "bg-gray-100 text-gray-800 border-gray-200";
  };

  const getStatusLabel = (status: string) => {
    // Try workflow.status first (uppercase), then approvisionnement (lowercase)
    const workflowTranslation = t(`workflow.status.${status}`);
    if (
      workflowTranslation &&
      !workflowTranslation.startsWith("workflow.status.")
    ) {
      return workflowTranslation;
    }
    const approTranslation = t(`approvisionnement.${status.toLowerCase()}`);
    if (
      approTranslation &&
      !approTranslation.startsWith("approvisionnement.")
    ) {
      return approTranslation;
    }
    // Fallback: format status nicely
    return status
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/^\w/, (c) => c.toUpperCase());
  };

  // Sort history by date, most recent first
  const sortedHistory = [...workflowHistory].sort(
    (a, b) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime(),
  );

  return (
    <div className={`bg-white rounded-lg shadow-sm ${className}`}>
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-2 mb-2">
          <Activity className="w-5 h-5 text-[#335D03]" />
          <h2 className="text-xl font-bold text-gray-900">
            {t("workflow.title")}
          </h2>
        </div>
        <div className="flex items-center gap-2 mt-4">
          <span className="text-sm font-medium text-gray-600">
            {t("workflow.current_status")}:
          </span>
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(
              currentStatus,
            )}`}
          >
            {getStatusLabel(currentStatus)}
          </span>
        </div>
      </div>

      <div className="p-6">
        <h3 className="text-lg font-semibold mb-4 text-gray-900">
          {t("workflow.history")}
        </h3>

        {sortedHistory.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            {t("workflow.no_history")}
          </div>
        ) : (
          <div className="space-y-4">
            {sortedHistory.map((item, index) => (
              <div
                key={index}
                className="relative pl-8 pb-4 border-l-2 border-gray-200 last:border-l-0 last:pb-0"
              >
                {/* Timeline dot */}
                <div
                  className={`absolute left-[-9px] top-0 w-4 h-4 rounded-full border-2 border-white ${
                    index === 0
                      ? "bg-[#335D03]"
                      : getStatusColor(item.status).includes("green")
                        ? "bg-green-500"
                        : getStatusColor(item.status).includes("blue")
                          ? "bg-blue-500"
                          : getStatusColor(item.status).includes("yellow")
                            ? "bg-yellow-500"
                            : getStatusColor(item.status).includes("red")
                              ? "bg-red-500"
                              : "bg-gray-400"
                  }`}
                />

                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium border ${getStatusColor(
                            item.status,
                          )}`}
                        >
                          {getStatusLabel(item.status)}
                        </span>
                        {index === 0 && (
                          <span className="px-2 py-1 rounded text-xs font-medium bg-[#335D03] text-white">
                            {t("workflow.current")}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-4 text-sm text-gray-600 mt-2">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>
                            {format(
                              new Date(item.changedAt),
                              "dd/MM/yyyy HH:mm",
                            )}
                          </span>
                        </div>

                        {item.changedBy && (
                          <div className="flex items-center gap-1">
                            <User className="w-4 h-4" />
                            <span>
                              {item.changedBy.name ||
                                item.changedBy.email ||
                                t("workflow.unknown_user")}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

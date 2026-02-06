import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { CheckCircle, ArrowLeft, AlertCircle } from "lucide-react";
import {
  ImportStep,
  AutoReconciliationStep,
  ManualCorrectionStep,
  ValidateReportStep,
} from "@/components/recouvrement";
import { useCampagnes } from "@/lib/api/hooks/useCampagnes";

interface RecouvrementWorkflowProps {
  onBackToList: () => void;
  onComplete: () => void;
}

export function RecouvrementWorkflow({
  onBackToList,
  onComplete,
}: RecouvrementWorkflowProps) {
  const { t } = useTranslation("common");
  const [currentStep, setCurrentStep] = useState(0);
  const [importData, setImportData] = useState<any>(null);
  const [reconciliationData, setReconciliationData] = useState<any>(null);
  const [selectedCampaign, setSelectedCampaign] = useState<string>("");

  // Fetch campaigns
  const { data: campaignsData } = useCampagnes({ page: 1, limit: 100 });
  const campaigns = campaignsData?.data || [];

  // Get selected campaign details
  const currentCampaign = campaigns.find(
    (c: any) => c._id === selectedCampaign,
  );
  const isCampaignOpen = currentCampaign?.status === "OPEN";

  const steps = [
    {
      id: 0,
      label: t("recouvrement.steps.import"),
      description: t("recouvrement.import.title"),
    },
    {
      id: 1,
      label: t("recouvrement.steps.auto_reconciliation"),
      description: t("recouvrement.reconciliation.auto_title"),
    },
    {
      id: 2,
      label: t("recouvrement.steps.manual_correction"),
      description: t("recouvrement.correction.title"),
    },
    {
      id: 3,
      label: t("recouvrement.steps.validate"),
      description: t("recouvrement.validate"),
    },
  ];

  const handleImportComplete = (data: any) => {
    setImportData(data);
  };

  const handleReconciliationComplete = (data: any) => {
    setReconciliationData(data);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Campaign Selection */}
      <div className="bg-white border rounded-lg p-4 sm:p-6 shadow-sm">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {t("common.select_campaign") || "Sélectionner une campagne"}
        </label>
        <select
          value={selectedCampaign}
          onChange={(e) => setSelectedCampaign(e.target.value)}
          className="w-full sm:w-1/2 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          disabled={currentStep > 0}
        >
          <option value="">{t("common.select") || "Sélectionner..."}</option>
          {campaigns.map((campaign: any) => (
            <option key={campaign._id} value={campaign._id}>
              {campaign.name}{" "}
              {campaign.status === "OPEN" ? "(Ouverte)" : "(Fermée)"}
            </option>
          ))}
        </select>
        {currentStep > 0 && (
          <p className="text-xs text-gray-500 mt-2">
            {t("recouvrement.campaign_locked")}
          </p>
        )}

        {/* Warning for open campaigns */}
        {selectedCampaign && isCampaignOpen && (
          <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-medium text-yellow-900 text-sm">
                  {t("recouvrement.campaign_open_warning")}
                </h4>
                <p className="text-sm text-yellow-700 mt-1">
                  {t("recouvrement.partial_reconciliation_notice")}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Stepper Header */}
      <div className="bg-white border rounded-lg p-6 overflow-x-auto shadow-sm">
        {" "}
        <div className="flex items-center justify-between min-w-max">
          {steps.map((step, index) => (
            <React.Fragment key={step.id}>
              <div className="flex flex-col items-center flex-1">
                {/* Step Circle */}
                <div className="relative flex items-center justify-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all duration-300 ${
                      index === currentStep
                        ? "bg-primary text-white ring-4 ring-primary/20 scale-110"
                        : index < currentStep
                          ? "bg-primary text-white"
                          : "bg-gray-200 text-gray-500"
                    }`}
                  >
                    {index < currentStep ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : (
                      <span>{index + 1}</span>
                    )}
                  </div>
                </div>

                {/* Step Label */}
                <div className="mt-3 text-center max-w-[120px]">
                  <p
                    className={`text-xs font-bold uppercase tracking-wider ${
                      index <= currentStep ? "text-primary" : "text-gray-400"
                    }`}
                  >
                    {step.label}
                  </p>
                </div>
              </div>

              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="flex-1 px-2 mb-8">
                  <div
                    className={`h-0.5 w-full transition-all duration-500 ${
                      index < currentStep ? "bg-primary" : "bg-gray-200"
                    }`}
                  />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Step Content Area */}
      <div className="bg-white border rounded-lg p-6 shadow-sm min-h-[400px]">
        {!selectedCampaign && currentStep === 0 && (
          <div className="flex flex-col items-center justify-center h-full py-12">
            <div className="text-center text-gray-500">
              <AlertCircle className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {t("recouvrement.select_campaign_first") ||
                  "Sélectionnez une campagne"}
              </h3>
              <p className="text-sm text-gray-600">
                {t("recouvrement.select_campaign_description") ||
                  "Veuillez sélectionner une campagne agricole pour commencer le processus de rapprochement"}
              </p>
            </div>
          </div>
        )}

        {selectedCampaign && currentStep === 0 && (
          <ImportStep
            onImportComplete={handleImportComplete}
            onNext={() => setCurrentStep(1)}
            campaignId={selectedCampaign}
          />
        )}
        {selectedCampaign && currentStep === 1 && (
          <AutoReconciliationStep
            onReconciliationComplete={handleReconciliationComplete}
            onNext={() => setCurrentStep(2)}
            onBack={() => setCurrentStep(0)}
            campaignId={selectedCampaign}
          />
        )}
        {selectedCampaign && currentStep === 2 && (
          <ManualCorrectionStep
            onNext={() => setCurrentStep(3)}
            onBack={() => setCurrentStep(1)}
            campaignId={selectedCampaign}
          />
        )}
        {selectedCampaign && currentStep === 3 && (
          <ValidateReportStep
            onBack={() => setCurrentStep(2)}
            onComplete={onComplete}
            campaignId={selectedCampaign}
          />
        )}
      </div>

      {/* Progress Bar Footer */}
      <div className="bg-white border rounded-lg p-4 shadow-sm">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-4">
            <button
              onClick={onBackToList}
              className="text-gray-500 hover:text-gray-700 flex items-center gap-1 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              {t("common.cancel") || "Annuler"}
            </button>
            <span className="text-gray-400">|</span>
            <span className="text-gray-600 font-medium">
              {t("common.step")} {currentStep + 1} {t("common.of")}{" "}
              {steps.length}
            </span>
          </div>

          <div className="flex items-center gap-4 w-1/3">
            <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-500 ease-out"
                style={{
                  width: `${((currentStep + 1) / steps.length) * 100}%`,
                }}
              />
            </div>
            <span className="text-primary font-bold">
              {Math.round(((currentStep + 1) / steps.length) * 100)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

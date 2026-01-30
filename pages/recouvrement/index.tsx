import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import React, { useState } from "react";
import { useTranslation } from "next-i18next";
import { useRouter } from "next/router";
import {
  ImportStep,
  AutoReconciliationStep,
  ManualCorrectionStep,
  ValidateReportStep,
} from "@/components/recouvrement";
import { CheckCircle } from "lucide-react";

function RecouvrementWorkflow() {
  const { t } = useTranslation("common");
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [importData, setImportData] = useState<any>(null);
  const [reconciliationData, setReconciliationData] = useState<any>(null);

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

  const handleComplete = () => {
    // Redirect to history page
    router.push("/recouvrement/historique");
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="bg-white border rounded-lg p-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {t("recouvrement.workflow")}
        </h1>
        <p className="text-gray-600 mt-2">
          {t("recouvrement.workflow_description") ||
            "Suivez les étapes pour effectuer le recouvrement des paiements"}
        </p>
      </div>

      {/* Stepper */}
      <div className="bg-white border rounded-lg p-6 overflow-x-auto">
        <div className="flex items-center justify-between min-w-max">
          {steps.map((step, index) => (
            <React.Fragment key={step.id}>
              <div className="flex flex-col items-center flex-1">
                {/* Step Circle */}
                <div className="relative flex items-center justify-center">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center font-semibold transition-all duration-300 ${
                      index === currentStep
                        ? "bg-primary text-primary-foreground ring-4 ring-primary/20 scale-110"
                        : index < currentStep
                          ? "bg-primary text-primary-foreground"
                          : "bg-gray-200 text-gray-500"
                    }`}
                  >
                    {index < currentStep ? (
                      <CheckCircle className="w-6 h-6" />
                    ) : (
                      <span>{index + 1}</span>
                    )}
                  </div>
                </div>

                {/* Step Label */}
                <div className="mt-3 text-center max-w-[120px]">
                  <p
                    className={`text-sm font-medium ${
                      index === currentStep
                        ? "text-primary"
                        : index < currentStep
                          ? "text-primary"
                          : "text-gray-500"
                    }`}
                  >
                    {step.label}
                  </p>
                  {index === currentStep && (
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                      {step.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="flex-1 px-4 pb-8">
                  <div
                    className={`h-1 rounded-full transition-all duration-300 ${
                      index < currentStep ? "bg-primary" : "bg-gray-200"
                    }`}
                  ></div>
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <div className="bg-white border rounded-lg p-6">
        {currentStep === 0 && (
          <ImportStep
            onImportComplete={handleImportComplete}
            onNext={() => setCurrentStep(1)}
          />
        )}
        {currentStep === 1 && (
          <AutoReconciliationStep
            onReconciliationComplete={handleReconciliationComplete}
            onNext={() => setCurrentStep(2)}
            onBack={() => setCurrentStep(0)}
          />
        )}
        {currentStep === 2 && (
          <ManualCorrectionStep
            onNext={() => setCurrentStep(3)}
            onBack={() => setCurrentStep(1)}
          />
        )}
        {currentStep === 3 && (
          <ValidateReportStep
            onBack={() => setCurrentStep(2)}
            onComplete={handleComplete}
          />
        )}
      </div>

      {/* Progress Indicator */}
      <div className="bg-white border rounded-lg p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">
            {t("common.progress") || "Progression"}:{" "}
            <span className="font-medium text-gray-900">
              {currentStep + 1} / {steps.length}
            </span>
          </span>
          <div className="flex-1 mx-4 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{
                width: `${((currentStep + 1) / steps.length) * 100}%`,
              }}
            ></div>
          </div>
          <span className="text-gray-600">
            {Math.round(((currentStep + 1) / steps.length) * 100)}%
          </span>
        </div>
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.workflow"),
})(RecouvrementWorkflow);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

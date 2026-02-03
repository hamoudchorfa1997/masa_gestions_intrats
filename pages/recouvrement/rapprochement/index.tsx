import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import React, { useState } from "react";
import { useTranslation } from "next-i18next";
import { Plus, List, ArrowLeft } from "lucide-react";
import { HistoriqueRecouvrement } from "@/components/recouvrement/HistoriqueRecouvrement";
import { RecouvrementWorkflow } from "@/components/recouvrement/RecouvrementWorkflow";

enum ViewMode {
  LIST = "LIST",
  WORKFLOW = "WORKFLOW",
}

function RecouvrementIndex() {
  const { t } = useTranslation("common");
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.LIST);

  return (
    <div className="space-y-6">
      {/* Barre d'action supérieure (Header dynamique) */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-4 sm:p-6 border rounded-lg shadow-sm gap-4">
        <div className="flex gap-3 order-1 sm:order-1">
          {viewMode === ViewMode.LIST ? (
            <button
              onClick={() => setViewMode(ViewMode.WORKFLOW)}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors font-medium shadow-sm"
            >
              <Plus className="w-5 h-5" />
              <span className="hidden sm:inline">
                {t("recouvrement.create_reconciliation")}
              </span>
              <span className="sm:hidden">{t("actions.create")}</span>
            </button>
          ) : (
            <button
              onClick={() => setViewMode(ViewMode.LIST)}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="hidden sm:inline">
                {t("recouvrement.back_to_list")}
              </span>
              <span className="sm:hidden">{t("common.back")}</span>
            </button>
          )}
        </div>

        <div className="order-2 sm:order-2">
          <h1 className="text-lg sm:text-xl font-bold text-gray-900">
            {viewMode === ViewMode.LIST
              ? t("recouvrement.list_title")
              : t("recouvrement.workflow_title")}
          </h1>
        </div>
      </div>

      {/* Contenu dynamique */}
      <div className="transition-all duration-300">
        {viewMode === ViewMode.LIST ? (
          <HistoriqueRecouvrement />
        ) : (
          <div className="bg-white border rounded-lg">
            <RecouvrementWorkflow
              onBackToList={() => setViewMode(ViewMode.LIST)}
              onComplete={() => setViewMode(ViewMode.LIST)}
            />
          </div>
        )}
      </div>
    </div>
  );
}

// Configuration du Layout
export default withAppLayout({
  headerTitle: (t) => t("navigation.recouvrement") || "Recouvrement",
})(RecouvrementIndex);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

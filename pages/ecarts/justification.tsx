import React from "react";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader } from "lucide-react";
import { useAddJustification, useEcartById } from "@/lib/api/hooks/useEcarts";
import { withAppLayout } from "@/components/layout/withAppLayout";
import Restricted from "@/components/restricted/Restricted";
import { PERMISSIONS } from "@/constants/permissions";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { FormBuilder } from "@/components/forms";
import type { FormConfig } from "@/components/forms/types";

function JustificationPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const { ecartId } = router.query;
  const { mutateAsync: addJustification } = useAddJustification();
  const { data: ecartData, isLoading: ecartLoading } = useEcartById(
    ecartId as string,
  );

  const formConfig: FormConfig = {
    fields: [
      {
        name: "reason",
        type: "textarea",
        label: t("ecarts.justification_reason"),
        isRequired: true,
        placeholder: t("ecarts.enter_detailed_justification"),
        validation: {
          isRequired: t("validations.required") as any,
          minLength: {
            value: 10,
            message: t("validations.min_length", { min: 10 }),
          },
        },
      },
      {
        name: "supportingDocuments",
        type: "file",
        label: t("ecarts.supporting_documents"),
        isMultiple: true,
        accept: ".pdf,.png,.jpg,.jpeg,.doc,.docx",
        maxFiles: 5,
        maxSizeMB: 10,
        placeholder: t("ecarts.document_upload_placeholder"),
      },
      {
        name: "notes",
        type: "textarea",
        label: t("ecarts.additional_notes"),
        placeholder: t("ecarts.enter_additional_notes"),
      },
    ],
    submitButtonText: "ecarts.submit_justification",
    hasResetButton: true,
    onSubmit: async (data) => {
      if (!ecartId) return;

      try {
        const payload = {
          ecartId: ecartId as string,
          reason: data.reason,
          notes: data.notes,
          supportingDocuments: data.supportingDocuments || [],
        };

        await addJustification(payload);

        toast.success(t("ecarts.messages.justification_added"));
        router.push("/ecarts");
      } catch (error: any) {
        toast.error(
          error.response?.data?.message ||
            t("ecarts.messages.justification_failed"),
        );
      }
    },
  };

  return (
    <Restricted permission={PERMISSIONS.ECARTS.JUSTIFY} showFallback={true}>
      <div className="space-y-6">
        {/* Ecart Info Card */}
        {ecartLoading ? (
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-center py-8">
                <Loader className="w-5 h-5 animate-spin text-blue-600 mr-2" />
                <span>{t("common.loading")}</span>
              </div>
            </CardContent>
          </Card>
        ) : ecartData ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {t("ecarts.ecart_information")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-600 font-semibold uppercase">
                    {t("ecarts.description")}
                  </p>
                  <p className="text-sm font-medium text-gray-900 mt-1">
                    {ecartData.description}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 font-semibold uppercase">
                    {t("ecarts.discrepancy")}
                  </p>
                  <p className="text-sm font-semibold text-red-600 mt-1">
                    {ecartData.discrepancyValue} (
                    {ecartData.discrepancyPercentage?.toFixed(2)}%)
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : null}

        {/* Form */}
        <Card>
          <CardContent className="pt-6">
            <FormBuilder {...formConfig} />
          </CardContent>
        </Card>
      </div>
    </Restricted>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("ecarts.add_justification"),
})(JustificationPage);

export async function getStaticProps(context: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(context.locale || "fr", ["common"])),
    },
  };
}

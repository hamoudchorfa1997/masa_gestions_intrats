import React, { useRef, useState, useMemo } from "react";
import { FormBuilder } from "@/components/forms";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { useTranslation } from "react-i18next";
import type { FormConfig } from "@/components/forms/types";
import { useRouter } from "next/router";
import { useCreateLettreCredit } from "@/lib/api/hooks/useLettreCredit";
import { useConsultations } from "@/lib/api/hooks/useConsultations";
import toast from "react-hot-toast";

function AddLettreCredit() {
  const { t } = useTranslation();
  const router = useRouter();
  const formRef = useRef<any>(null);
  const [selectedConsultationId, setSelectedConsultationId] =
    useState<string>("");

  const createMutation = useCreateLettreCredit();
  const { data: consultations } = useConsultations({ limit: 100 });

  // Get products from selected consultation's besoin
  const consultationProducts = useMemo(() => {
    if (!selectedConsultationId || !consultations?.data) return [];

    const consultation = consultations.data.find(
      (c: any) => c._id === selectedConsultationId,
    );
    if (
      !consultation?.besoinsId ||
      typeof consultation.besoinsId !== "object" ||
      !("products" in consultation.besoinsId)
    )
      return [];

    return (consultation.besoinsId as any).products.map((p: any) => ({
      label: p.productId?.nameFr || p.productId?.name || "N/A",
      value: p.productId?._id || p.productId,
      maxQuantity: p.quantity,
    }));
  }, [selectedConsultationId, consultations]);

  const formConfig: FormConfig = {
    numberCols: 1,
    groups: [
      {
        fields: [
          {
            name: "consultationId",
            type: "select",
            label: t("lettreCredit.consultation"),
            isRequired: true,
            isSearchable: true,
            options: (consultations?.data || []).map((c: any) => ({
              label:
                c?.besoinsId?.campaignId?.name ??
                t("lettreCredit.unknownConsultation"),
              value: c._id,
            })),
          },
          {
            name: "bankName",
            type: "text",
            label: t("lettreCredit.bankName"),
            placeholder: t("lettreCredit.enterBankName"),
          },
          {
            name: "openedAt",
            type: "date",
            label: t("lettreCredit.openedAt"),
            isRequired: true,
          },
          {
            name: "confirmedAt",
            type: "date",
            label: t("lettreCredit.confirmedAt"),
            isRequired: true,
          },
          {
            name: "validatedAt",
            type: "date",
            label: t("lettreCredit.validatedAt"),
          },
          {
            name: "isValidatedByCdd",
            type: "checkbox",
            label: t("lettreCredit.validatedByCdd"),
          },
        ],
      },
      {
        fields: [
          {
            name: "chargedQuantity",
            type: "compound",
            label: "",
            header: [t("lettreCredit.product"), t("lettreCredit.quantity")],
            items: [
              {
                name: "productId",
                type: "select",
                label: t("lettreCredit.product"),
                options: consultationProducts,
                placeholder: selectedConsultationId
                  ? t("lettreCredit.selectProduct")
                  : t("lettreCredit.selectConsultationFirst"),
              },
              {
                name: "quantity",
                type: "number",
                label: t("lettreCredit.quantity"),
                placeholder: t("lettreCredit.enterQuantity"),
              },
            ],
          },
        ],
      },
      {
        fields: [
          {
            name: "documents",
            type: "file",
            label: t("lettreCredit.documents"),
            accept: ".pdf,.doc,.docx,.jpg,.png",
          },
        ],
      },
    ],

    submitButtonText: t("common.save"),
    hasResetButton: false,

    onSubmit: async (data: any) => {
      try {
        // Validate consultation is selected
        if (!data.consultationId) {
          toast.error(t("lettreCredit.consultationRequired"));
          return;
        }

        // Filter and validate charged quantities
        const chargedQuantity = (data.chargedQuantity || []).filter(
          (q: any) => q.productId && Number(q.quantity) > 0,
        );

        if (chargedQuantity.length === 0) {
          toast.error(t("lettreCredit.quantityRequired"));
          return;
        }

        const payload = {
          ...data,
          chargedQuantity,
          isValidatedByCdd: Boolean(data.isValidatedByCdd),
        };

        await toast.promise(createMutation.mutateAsync(payload), {
          loading: t("actions.loading_creation"),
          success: t("actions.record_created"),
          error: t("actions.creation_error"),
        });

        router.push("/approvisionnement/lettre-credit");
      } catch (error) {
        console.error("Error creating lettre credit:", error);
        toast.error(t("actions.creation_error"));
      }
    },
  };

  return <FormBuilder ref={formRef} {...formConfig} />;
}

export default withAppLayout({
  headerTitle: (t) => t("lettreCredit.newTitle"),
})(AddLettreCredit);

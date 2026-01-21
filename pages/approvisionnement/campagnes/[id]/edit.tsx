import React, { useRef, useEffect } from "react";
import { FormBuilder } from "@/components/forms";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { useTranslation } from "react-i18next";
import type { FormConfig } from "@/components/forms/types";
import { useRouter } from "next/router";
import { useCampagne, useUpdateCampagne } from "@/lib/api/hooks/useCampagnes";
import { useProducts } from "@/lib/api/hooks/useProduct";
import { useEditDefaultValues } from "@/hooks/useEditDefaultvalues";
import toast from "react-hot-toast";
import { Skeleton } from "@/components/ui/skeleton";
function EditCampaign() {
  const { t } = useTranslation();
  const formRef = useRef<any>(null);
  const router = useRouter();
  const { id } = router.query;
  console.log("Editing campaign with id:", id);
  const isEditMode = Boolean(id);

  const { data: campaign, isLoading: campaignLoading } = useCampagne(
    id as string
  );
  const { data: products, isLoading: productsLoading } = useProducts();
  const updateMutation = useUpdateCampagne();

  // Transform products to options format
  const productOptions =
    products?.data?.map((product: any) => ({
      label: product.name,
      value: product._id,
    })) || [];

  const defaultValues = useEditDefaultValues({
    data: campaign,
    isEditMode,
    mapper: (campaign: any) => ({
      name: campaign.name,
      status: campaign.status,
      startDateAt: campaign.startDateAt
        ? new Date(campaign.startDateAt)
        : undefined,
      endDateAt: campaign.endDateAt ? new Date(campaign.endDateAt) : undefined,
      settings: Array.isArray(campaign.settings)
        ? campaign.settings.map((setting: any) => ({
            productId: setting.productId?._id ?? setting.productId,
            unitPrice: setting.unitPrice ?? 0,
            subsidyRate: setting.subsidyRate ?? 0,
            dosePerHa: setting.dosePerHa ?? 0,
          }))
        : [],
    }),
  });

  const formConfig: FormConfig = {
    defaultValues: defaultValues,
    numberCols: 1,

    groups: [
      {
        fields: [
          {
            name: "name",
            type: "text",
            label: t("campaign.name"),
            isRequired: true,
          },
          {
            name: "status",
            type: "select",
            label: t("campaign.status"),
            options: [
              { label: "Ouverte", value: "OPEN" },
              { label: "Fermée", value: "CLOSED" },
            ],
          },
          {
            name: "startDateAt",
            type: "date",
            label: t("campaign.start_date"),
            isRequired: true,
          },
          {
            name: "endDateAt",
            type: "date",
            label: t("campaign.end_date"),
            isRequired: true,
          },
        ],
      },
      {
        fields: [
          {
            type: "compound",
            name: "settings",
            label: t("campaign.settings"),
            header: [
              t("approvisionnement.product"),
              t("campaign.unit_price"),
              t("campaign.subsidy_rate"),
              t("campaign.dose_per_ha"),
            ],

            items: [
              {
                name: "settings.productId",
                type: "select",
                placeholder: "Sélectionner un produit",
                options: productOptions,
              },
              {
                name: "settings.unitPrice",
                type: "number",
                placeholder: "Prix unitaire",
              },
              {
                name: "settings.subsidyRate",
                type: "number",
                placeholder: "Taux %",
              },
              {
                name: "settings.dosePerHa",
                type: "number",
                placeholder: "Dose/ha",
              },
            ],

            isRequired: true,
          },
        ],
      },
    ],

    submitButtonText: t("common.save"),
    hasResetButton: false,

    onSubmit: async (data: any) => {
      try {
        const settings = (data.settings ?? [])
          .filter((s: any) => s?.productId)
          .map((s: any) => ({
            productId: s.productId,
            unitPrice: Number(s.unitPrice) || 0,
            subsidyRate: Number(s.subsidyRate) || 0,
            dosePerHa: Number(s.dosePerHa) || 0,
          }));

        toast.promise(
          updateMutation.mutateAsync({
            id: id as string,
            data: {
              name: data.name,
              startDateAt: new Date(data.startDateAt),
              endDateAt: new Date(data.endDateAt),
              status: data.status,
              settings,
            },
          }),
          {
            loading: t("actions.loading_update"),
            success: t("actions.record_created"),
            error: t("actions.update_error"),
          }
        );

        router.push("/approvisionnement/campagnes");
      } catch (error) {
        console.error("Failed to update campaign", error);
      }
    },
  };

  if (campaignLoading || productsLoading) {
    return (
      <div className="p-8 text-center">
        <Skeleton />
      </div>
    );
  }

  if (!campaign) {
    return <div className="p-8 text-center">{t("campaign.not_found")}</div>;
  }

  return <FormBuilder ref={formRef} {...formConfig} />;
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.edit_campaign"),
})(EditCampaign);

export async function getServerSideProps({ locale }: any) {
  const { serverSideTranslations } = await import(
    "next-i18next/serverSideTranslations"
  );

  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

import React, { use, useRef } from "react";
import { FormBuilder } from "@/components/forms";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { useTranslation } from "react-i18next";
import type { FormConfig } from "@/components/forms/types";
import { useRouter } from "next/router";
import { useCampagne, useCreateCampagne } from "@/lib/api/hooks/useCampagnes";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import { useProducts } from "@/lib/api/hooks/useProduct";
import toast from "react-hot-toast";

const schema = z.object({
  name: z.string().min(1, "Le nom de la campagne est requis"),

  startDateAt: z.string().min(1, "La date de début est requise"),
  endDateAt: z.string().min(1, "La date de fin est requise"),

  status: z.enum(["OPEN", "CLOSED"]),

  settings: z
    .array(
      z.object({
        productId: z.string().min(1, "Produit requis"),
        unitPrice: z.number().min(0, "Prix invalide"),
        subsidyRate: z.number().min(0).max(100),
        dosePerHa: z.number().min(0),
      })
    )
    .min(1, "Au moins un produit est requis"),
});

type FormData = z.infer<typeof schema>;

function AddCampaign() {
  const { t } = useTranslation();
  const formRef = useRef<any>(null);
  const router = useRouter();
  const createMutation = useCreateCampagne();

  const { data: products, isLoading: productsLoading } = useProducts();

  // Transform products to options format
  const productOptions =
    products?.data?.map((product: any) => ({
      label: product.name,
      value: product._id,
    })) || [];

  const formConfig: FormConfig = {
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
          createMutation.mutateAsync({
            name: data.name,
            startDateAt: new Date(data.startDateAt),
            endDateAt: new Date(data.endDateAt),
            status: data.status,
            settings,
          }),
          {
            loading: t("actions.loading_creation"),
            success: t("actions.record_created"),
            error: t("actions.creation_error"),
          }
        );

        router.push("/approvisionnement/campagnes");
      } catch (error) {
        console.error("Failed to create campaign", error);
      }
    },
  };

  if (productsLoading) {
    return <div>Chargement des produits...</div>;
  }

  return <FormBuilder ref={formRef} {...formConfig} />;
}
export default withAppLayout({
  headerTitle: (t) => t("navigation.add_campaign"),
})(AddCampaign);

export async function getStaticProps({ locale }: any) {
  const { serverSideTranslations } = await import(
    "next-i18next/serverSideTranslations"
  );

  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

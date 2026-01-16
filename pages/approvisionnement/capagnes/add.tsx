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

  const { register } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      status: "OPEN",
      settings: [],
    },
  });
  const { data: products, isLoading: productsLoading } = useProducts();

  const formConfig: FormConfig = {
    numberCols: 2,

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
            label: t("common.status"),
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
            header: [
              t("approvisionnement.product"),
              t("campaign.unit_price"),
              t("campaign.subsidy_rate"),
              t("campaign.dose_per_ha"),
            ],
            items: [
              {
                name: "settings.0.productId",
                type: "select",
                options:
                  products &&
                  products.data.map((p) => ({
                    label: p.name,
                    value: p.id,
                  })),
              },
              {
                name: "unitPrice",
                type: "number",
              },
              {
                name: "subsidyRate",
                type: "number",
              },
              {
                name: "dosePerHa",
                type: "number",
              },
            ],
            label: t("campaign.settings"),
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
            unitPrice: Number(s.unitPrice),
            subsidyRate: Number(s.subsidyRate),
            dosePerHa: Number(s.dosePerHa),
          }));

        await createMutation.mutateAsync({
          name: data.name,
          startDateAt: new Date(data.startDateAt),
          endDateAt: new Date(data.endDateAt),
          status: data.status,
          settings,
        });

        router.push("/campaigns");
      } catch (error) {
        console.error("Failed to create campaign", error);
      }
    },
  };

  return <FormBuilder ref={formRef} {...formConfig} />;
}
export default withAppLayout({
  headerTitle: (t) => t("navigation.add_besoins"),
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

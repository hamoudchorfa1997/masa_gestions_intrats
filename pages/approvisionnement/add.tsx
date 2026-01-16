import React, { useRef } from "react";
import { FormBuilder } from "@/components/forms";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { useTranslation } from "react-i18next";
import type { FormConfig } from "@/components/forms/types";
import { useRouter } from "next/router";
import { useBesoins, useCreateBesoin } from "@/lib/api/hooks/useBesoins";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import { useCampagnes } from "@/lib/api/hooks/useCampagnes";

const schema = z.object({
  campagneId: z.string().min(1, "La campagne est requise"),
  products: z
    .array(
      z.object({
        productId: z.string().min(1, "Le produit est requis"),
        quantity: z.number().min(1, "La quantité doit être au moins 1"),
      })
    )
    .min(1, "Au moins un produit est requis"),
  deliveryDeadlineAt: z
    .string()
    .min(1, "La date limite de livraison est requise"),
  justification: z.string().min(1, "La justification est requise"),
  status: z.enum(["DRAFT", "SENT", "APPROVED"]),
});
type FormData = z.infer<typeof schema>;

function AddBesoin() {
  const { t } = useTranslation();
  const formRef = useRef<any>(null);
  const router = useRouter();
  const createMutation = useCreateBesoin();
  const { data: campagnes, isLoading } = useCampagnes();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      status: "DRAFT",
    },
  });
  const formConfig: FormConfig = {
    numberCols: 2,
    groups: [
      {
        fields: [
          {
            name: "campagneId",
            type: "select",
            label: t("approvisionnement.campaign"),
            options: (campagnes?.data || []).map((c: any) => ({
              label: c.name,
              value: c._id,
            })),
            isRequired: true,
          },
          {
            name: "deliveryDeadlineAt",
            type: "date",
            label: t("approvisionnement.date_limit"),
            isRequired: true,
          },
          {
            name: "justification",
            type: "file",
            label: t("approvisionnement.justification"),
            isRequired: true,
          },
        ],
      },
      {
        fields: [
          {
            type: "product",
          },
        ],
      },
    ],

    submitButtonText: t("common.save"),
    hasResetButton: false,

    onSubmit: async (data: any) => {
      try {
        // rawData.products contient entries pour chaque produit présenté (selected, productId, quantity)
        const selectedProducts = (data.products ?? [])
          .filter(
            (p: any) => p && (p.selected === true || Number(p.quantity) > 0)
          )
          .map((p: any) => ({
            productId: p.productId,
            quantity: Number(p.quantity) || 0,
          }));

        const payload = {
          campaignId: data.campagneId,
          products: selectedProducts,
          deliveryDeadlineAt: new Date(data.deliveryDeadlineAt),
          justification: data.justification,
          status: data.status ?? "DRAFT",
        };

        await createMutation.mutateAsync({
          ...data,
          dateLivraison: new Date(data.dateLivraison),
        });
        router.push("/besoins");
      } catch (error) {
        console.error("Failed to create besoins", error);
        // You could add a toast notification here
      }
    },
  };

  return <FormBuilder ref={formRef} {...formConfig} />;
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.add_besoins"),
})(AddBesoin);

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

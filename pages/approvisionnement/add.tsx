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
  const besoins = useBesoins();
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
            type: "text",
            label: t("approvisionnement.campaign"),
            placeholder: t("approvisionnement.enter_campaign_name"),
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
            name: "ureaSelected",
            type: "product",
            label: "Urée",
            product: {
              label: "Urée",
              unit: "Kg",
              quantityName: "ureaQuantity",
            },
          },
          {
            name: "dapSelected",
            type: "product",
            label: "DAP",
            product: {
              label: "DAP",
              unit: "Kg",
              quantityName: "dapQuantity",
            },
          },
        ],
      },
    ],

    submitButtonText: t("common.save"),
    hasResetButton: false,

    onSubmit: async (data) => {
      try {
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

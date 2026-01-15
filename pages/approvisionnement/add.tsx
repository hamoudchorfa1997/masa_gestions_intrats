import React, { useRef } from "react";
import { FormBuilder } from "@/components/forms";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { useTranslation } from "react-i18next";
import { ChevronRight } from "lucide-react";
import type { FormConfig } from "@/components/forms/types";
import { useRouter } from "next/router";
import { useCreateBesoin } from "@/lib/api/hooks/useBesoins";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
const schema = z.object({
  numero: z.string().min(1, "Le numéro est requis"),
  campagneAgricole: z.string().min(1, "La campagne agricole est requise"),
  dateLivraison: z.string().min(1, "La date de livraison est requise"),
  status: z.enum(["Livré", "En cours", "Annulé"]),
});

type FormData = z.infer<typeof schema>;

function AddBesoin() {
  const { t } = useTranslation();
  const formRef = useRef<any>(null);
  const router = useRouter();
  const createMutation = useCreateBesoin();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      status: "En cours",
    },
  });
  const formConfig: FormConfig = {
    numberCols: 2,
    groups: [
      {
        fields: [
          {
            name: "campagne",
            type: "text",
            label: t("approvisionnement.campaign"),
            placeholder: t("approvisionnement.enter_campaign_name"),
            isRequired: true,
          },
          {
            name: "dateLimite",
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
            headerTitle: {
              left: t("approvisionnement.product"),
              right: t("approvisionnement.quantity"),
            },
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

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
import toast from "react-hot-toast";
import { WORKFLOW_STATUS } from "@/constants/status";

const schema = z.object({
  products: z
    .array(
      z.object({
        productId: z.string().min(1, "Le produit est requis"),
        quantity: z.number().min(1, "La quantité doit être au moins 1"),
      }),
    )
    .min(1, "Au moins un produit est requis"),
  deliveryDeadlineAt: z
    .string()
    .min(1, "La date limite de livraison est requise"),
  justification: z.string().min(1, "La justification est requise"),
  status: z
    .enum([
      WORKFLOW_STATUS.BESOIN_DRAFT,
      WORKFLOW_STATUS.BESOIN_SENT_TO_CAAM,
    ] as const)
    .default(WORKFLOW_STATUS.BESOIN_DRAFT),
});
type FormData = z.infer<typeof schema>;

function AddBesoin() {
  const { t } = useTranslation();
  const formRef = useRef<any>(null);
  const router = useRouter();
  const createMutation = useCreateBesoin();

  const formConfig: FormConfig = {
    numberCols: 1,
    groups: [
      {
        fields: [
          {
            name: "deliveryDeadlineAt",
            type: "date",
            label: t("approvisionnement.date_limit"),
            isRequired: true,
          },
          {
            name: "products",
            type: "product",
          },
          {
            name: "justification",
            type: "file",
            accept: "image/*,application/pdf,video/*",
            label: t("approvisionnement.justification"),
            isRequired: true,
          },

          {
            name: "status",
            type: "select",
            label: t("approvisionnement.status"),
            isRequired: true,
            options: [
              {
                label: t(`approvisionnement.besoin_draft`),
                value: WORKFLOW_STATUS.BESOIN_DRAFT,
              },
              {
                label: t(`approvisionnement.besoin_sent_to_caam`),
                value: WORKFLOW_STATUS.BESOIN_SENT_TO_CAAM,
              },
            ],
          },
        ],
      },
    ],

    submitButtonText: t("common.save"),
    hasResetButton: false,

    onSubmit: async (data: any) => {
      try {
        console.log("Form data received:", data);
        console.log("Justification URL:", data.justification);

        // Filter and map selected products
        const selectedProducts =
          data.products
            ?.filter((p: any) => p?.selected && Number(p.quantity) > 0)
            .map((p: any) => ({
              productId: p.productId,
              quantity: Number(p.quantity),
            })) || [];

        if (!selectedProducts.length) {
          toast.error("Veuillez sélectionner au moins un produit");
          return;
        }

        // Build payload with uploaded S3 URL
        const payload = {
          products: selectedProducts,
          deliveryDeadlineAt: new Date(data.deliveryDeadlineAt),
          justification: data.justification, // S3 URL already uploaded by FormBuilder
          status: data.status ?? WORKFLOW_STATUS.BESOIN_DRAFT,
        };

        console.log("Payload to send:", payload);

        await toast.promise(createMutation.mutateAsync(payload), {
          loading: t("actions.loading_creation"),
          success: t("actions.record_created"),
          error: t("actions.creation_error"),
        });

        router.push("/approvisionnement/besoins");
      } catch (err) {
        console.error(err);
        toast.error("Erreur lors de l’enregistrement");
      }
    },
  };

  return <FormBuilder ref={formRef} {...formConfig} />;
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.add_besoins"),
})(AddBesoin);

export async function getStaticProps({ locale }: any) {
  const { serverSideTranslations } =
    await import("next-i18next/serverSideTranslations");

  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

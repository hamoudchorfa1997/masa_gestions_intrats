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
import { BESOIN_STATUS } from "@/constants/status";

const schema = z.object({
  campaignId: z.string().min(1, "La campagne est requise"),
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
  status: z.enum(["DRAFT", "SENT", "APPROVED"]),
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
      status: BESOIN_STATUS.DRAFT,
    },
  });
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
            options: Object.values(BESOIN_STATUS).map((s) => ({
              label: t(`approvisionnement.${s.toLowerCase()}`),
              value: s,
            })),
          },
        ],
      },
    ],

    submitButtonText: t("common.save"),
    hasResetButton: false,

    // onSubmit: async (data: any) => {
    //   try {
    //     const fileUploadHandle =
    //       formRef.current?.getFieldRef?.("justification");

    //     if (fileUploadHandle && fileUploadHandle.uploadPendingFiles) {
    //       console.log("Début de l'upload S3...");
    //       await fileUploadHandle.uploadPendingFiles();
    //       console.log("Upload S3 terminé.");
    //     }

    //     const updatedData = formRef.current?.getValues?.() || data;

    //     console.log("Données avec URL S3:", updatedData);
    //     console.log("Données reçues du formulaire:", data);
    //     const selectedProducts = data.products
    //       .filter(
    //         (p: any) => p && p.selected === true && Number(p.quantity) > 0,
    //       )
    //       .map((p: any) => ({
    //         productId: p.productId,
    //         quantity: Number(p.quantity),
    //       }));
    //     console.log("Produits sélectionnés après filtrage:", selectedProducts); // DEBUG : vérifiez la console F12
    //     if (selectedProducts.length === 0) {
    //       alert(
    //         "Veuillez sélectionner au moins un produit avec une quantité supérieure à 0.",
    //       );
    //       return;
    //     }

    //     const payload = {
    //       products: selectedProducts,
    //       deliveryDeadlineAt: new Date(data.deliveryDeadlineAt),
    //       justification: data.justification,
    //       status: data.status ?? BESOIN_STATUS.DRAFT,
    //     };
    //     console.log("Payload:", payload);
    //     toast.promise(createMutation.mutateAsync(payload), {
    //       loading: t("actions.loading_creation"),
    //       success: t("actions.record_created"),
    //       error: t("actions.creation_error"),
    //     });
    //     await router.push("/approvisionnement/besoins");
    //   } catch (error) {
    //     console.error("Erreur détaillée:", error);
    //     alert("Erreur: " + (error as Error).message);
    //   }
    // },
    onSubmit: async (data: FormData) => {
      try {
        //  Récupérer la ref du champ file
        const fileUploadHandle =
          formRef.current?.getFieldRef?.("justification");

        //  Upload manuel au submit
        if (fileUploadHandle?.uploadPendingFiles) {
          await fileUploadHandle.uploadPendingFiles();
        }

        //  Re-récupérer les valeurs APRÈS upload
        const values = formRef.current.getValues();

        //  Construire les produits
        const selectedProducts = values.products
          .filter((p: any) => p?.selected && Number(p.quantity) > 0)
          .map((p: any) => ({
            productId: p.productId,
            quantity: Number(p.quantity),
          }));

        if (!selectedProducts.length) {
          toast.error("Veuillez sélectionner au moins un produit");
          return;
        }

        //  Payload FINAL (URL S3 incluse)
        const payload = {
          products: selectedProducts,
          deliveryDeadlineAt: new Date(values.deliveryDeadlineAt),
          justification: values.justification, //  URL S3
          status: values.status ?? BESOIN_STATUS.DRAFT,
        };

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

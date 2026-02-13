import React, { useRef } from "react";
import { FormBuilder } from "@/components/forms";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { useTranslation } from "react-i18next";
import type { FormConfig } from "@/components/forms/types";
import { useRouter } from "next/router";
import { useCampagnes } from "@/lib/api/hooks/useCampagnes";
import {
  useBesoin,
  useBesoins,
  useUpdateBesoin,
} from "@/lib/api/hooks/useBesoins";
import { useProducts } from "@/lib/api/hooks/useProduct";
import { useEditDefaultValues } from "@/hooks/useEditDefaultvalues";
import toast from "react-hot-toast";
import { WORKFLOW_STATUS } from "@/constants/status";
import Loader from "@/components/layout/Loader";

function EditBesoin() {
  const { t } = useTranslation();
  const formRef = useRef<any>(null);
  const router = useRouter();
  const { id } = router.query;
  const isEditMode = Boolean(id);

  const { data: besoin, isLoading: besoinLoading } = useBesoin(id as string);
  const { data: products, isLoading: productsLoading } = useProducts();
  const updateMutation = useUpdateBesoin();

  const defaultValues = useEditDefaultValues({
    data: besoin,
    isEditMode,
    mapper: (b: any) => {
      console.log("Mapping besoin to form default values:", b);
      return {
        deliveryDeadlineAt: b.deliveryDeadlineAt
          ? new Date(b.deliveryDeadlineAt)
          : undefined,
        status: b.workflowId?.status || b.status,
        justification: b.justification || "",
        products: Array.isArray(b.products)
          ? b.products.map((p: any) => ({
              productId: p.productId?._id ?? p.productId,
              quantity: p.quantity,
              selected: p.quantity > 0,
            }))
          : [],
      };
    },
  });

  const formConfig: FormConfig = {
    defaultValues,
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
        // Filter only selected products with quantity > 0
        const selectedProducts = (data.products || [])
          .filter((p: any) => p.selected && Number(p.quantity) > 0)
          .map((p: any) => ({
            productId: p.productId,
            quantity: Number(p.quantity),
          }));

        if (!selectedProducts.length) {
          alert(t("approvisionnement.select_at_least_one_product"));
          return;
        }

        const payload = {
          products: selectedProducts,
          deliveryDeadlineAt: new Date(data.deliveryDeadlineAt),
          justification: data.justification,
          status: data.status,
        };

        toast.promise(
          updateMutation.mutateAsync({
            id: id as string,
            data: payload,
          }),
          {
            loading: t("actions.loading_update"),
            success: t("actions.record_created"),
            error: t("actions.update_error"),
          },
        );

        router.push("/approvisionnement/besoins");
      } catch (err) {
        console.error("Erreur édition besoin:", err);
        alert("Erreur: " + (err as Error).message);
      }
    },
  };

  if (besoinLoading || productsLoading) {
    return <Loader />;
  }

  if (!besoin) {
    return <div className="p-8 text-center">{t("common.not_found")}</div>;
  }

  return <FormBuilder ref={formRef} {...formConfig} />;
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.edit_besoins"),
})(EditBesoin);

export async function getServerSideProps({ locale }: any) {
  const { serverSideTranslations } =
    await import("next-i18next/serverSideTranslations");

  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

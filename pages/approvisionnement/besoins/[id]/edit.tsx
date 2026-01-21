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
import { BESOIN_STATUS } from "@/constants/status";

function EditBesoin() {
  const { t } = useTranslation();
  const formRef = useRef<any>(null);
  const router = useRouter();
  const { id } = router.query;
  const isEditMode = Boolean(id);

  const { data: besoin, isLoading: besoinLoading } = useBesoin(id as string);
  const { data: campagnes } = useCampagnes();
  const { data: products, isLoading: productsLoading } = useProducts();
  const updateMutation = useUpdateBesoin();

  const productOptions =
    products?.data?.map((product: any) => ({
      label: product.name,
      value: product._id,
    })) || [];

  const defaultValues = useEditDefaultValues({
    data: besoin,
    isEditMode,
    mapper: (b: any) => ({
      campaignId: b.campaignId?._id ?? b.campaignId,
      deliveryDeadlineAt: b.deliveryDeadlineAt
        ? new Date(b.deliveryDeadlineAt)
        : undefined,
      status: b.status,
      justification: b.justification,
      products: Array.isArray(b.products)
        ? b.products.map((p: any) => ({
            productId: p.productId?._id ?? p.productId,
            quantity: p.quantity,
            selected: p.quantity > 0,
          }))
        : [],
    }),
  });

  const formConfig: FormConfig = {
    defaultValues,
    numberCols: 2,
    groups: [
      {
        fields: [
          {
            name: "campaignId",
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
            name: "status",
            type: "select",
            label: t("approvisionnement.status"),
            isRequired: true,
            options: Object.values(BESOIN_STATUS).map((s) => ({
              label: t(`approvisionnement.${s.toLowerCase()}`),
              value: s,
            })),
          },
          {
            name: "justification",
            type: "file",
            accept: "image/*,application/pdf,video/*",
            label: t("approvisionnement.justification"),
            isRequired: true,
          },
        ],
      },
      {
        fields: [
          {
            name: "products",
            type: "product",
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
          campaignId: data.campaignId,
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
          }
        );

        router.push("/approvisionnement/besoins");
      } catch (err) {
        console.error("Erreur édition besoin:", err);
        alert("Erreur: " + (err as Error).message);
      }
    },
  };

  if (besoinLoading || productsLoading) {
    return <div className="p-8 text-center">{t("common.loading")}</div>;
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
  const { serverSideTranslations } = await import(
    "next-i18next/serverSideTranslations"
  );

  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

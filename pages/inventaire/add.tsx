import React, { useRef } from "react";
import { FormBuilder } from "@/components/forms";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { useTranslation } from "react-i18next";
import type { FormConfig } from "@/components/forms/types";
import { useRouter } from "next/router";
import { useBatchCreatePhysical } from "@/lib/api/hooks/useInventory";
import { useEntrepots } from "@/lib/api/hooks/useEntrepots";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import toast from "react-hot-toast";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { PERMISSIONS } from "@/constants/permissions";
import Restricted from "@/components/restricted/Restricted";

const schema = z.object({
  entrepotId: z.string().min(1, "L'entrepôt est requis"),
  inventoryDate: z.string().min(1, "La date d'inventaire est requise"),
  products: z
    .array(
      z.object({
        productId: z.string().min(1, "Le produit est requis"),
        quantity: z.number().min(0, "La quantité doit être au moins 0"),
      }),
    )
    .min(1, "Au moins un produit est requis"),
});

type FormData = z.infer<typeof schema>;

function AddPhysicalInventory() {
  const { t } = useTranslation();
  const formRef = useRef<any>(null);
  const router = useRouter();
  const createMutation = useBatchCreatePhysical();
  const { data: entrepots, isLoading } = useEntrepots({ page: 1, limit: 100 });

  const formConfig: FormConfig = {
    numberCols: 1,
    groups: [
      {
        fields: [
          {
            name: "entrepotId",
            type: "select",
            label: t("inventory.warehouse"),
            options: (entrepots?.data || []).map((e: any) => ({
              label: e.name,
              value: e._id,
            })),
            isRequired: true,
          },
          {
            name: "inventoryDate",
            type: "date",
            label: t("inventory.inventory_date"),
            isRequired: true,
          },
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
        console.log("Données reçues du formulaire:", data);
        const selectedProducts = data.products
          .filter(
            (p: any) => p && p.selected === true && Number(p.quantity) > 0,
          )
          .map((p: any) => ({
            productId: p.productId,
            entrepotId: data.entrepotId,
            actualQuantity: Number(p.quantity),
          }));
        console.log("Produits sélectionnés après filtrage:", selectedProducts);

        if (selectedProducts.length === 0) {
          toast.error(t("inventory.no_quantities_entered"));
          return;
        }

        const payload = {
          items: selectedProducts,
          inventoryDate: new Date(data.inventoryDate),
        };

        console.log("Payload:", payload);

        await toast.promise(createMutation.mutateAsync(payload), {
          loading: t("actions.loading_creation"),
          success: t("inventory.inventory_saved_success"),
          error: t("actions.creation_error"),
        });

        await router.push({
          pathname: "/inventaire",
          query: {
            entrepotId: data.entrepotId,
          },
        });
      } catch (error) {
        console.error("Erreur détaillée:", error);
      }
    },
  };

  return (
    <Restricted permission={PERMISSIONS.INVENTAIRE.CREATE}>
      <FormBuilder ref={formRef} {...formConfig} />
    </Restricted>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("inventaire.new_inventory"),
})(AddPhysicalInventory);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

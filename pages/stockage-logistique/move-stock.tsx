import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";
import { useEntrepots } from "@/lib/api/hooks/useEntrepots";
import { useProducts } from "@/lib/api/hooks/useProduct";
import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { useMoveStock } from "@/lib/api/hooks/useStock";
import { FormBuilder } from "@/components/forms";
import type { FormConfig } from "@/components/forms/types";
import z from "zod";
import Restricted from "@/components/restricted/Restricted";
import { PERMISSIONS } from "@/constants/permissions";

const schema = z.object({
  sourceEntrepot: z.string().min(1, "L'entrepôt source est requis"),
  destEntrepot: z.string().min(1, "L'entrepôt destination est requis"),
  products: z
    .array(
      z.object({
        productId: z.string().min(1, "Le produit est requis"),
        quantity: z.number().min(1, "La quantité doit être au moins 1"),
        allocatedFromLots: z
          .array(
            z.object({
              lotId: z.string(),
              quantityFromLot: z.number(),
            }),
          )
          .optional(),
      }),
    )
    .min(1, "Au moins un produit est requis"),
});

type FormData = z.infer<typeof schema>;

function MoveStockPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const formRef = useRef<any>(null);
  const moveStock = useMoveStock();
  const [selectedSourceEntrepot, setSelectedSourceEntrepot] =
    useState<string>("");

  // Data hooks
  const { data: entrepots, isLoading: entrepotsLoading } = useEntrepots();
  const { data: products, isLoading: productsLoading } = useProducts();

  if (entrepotsLoading || productsLoading) {
    return <div className="p-8 text-center">{t("Chargement...")}</div>;
  }

  const sourceEntrepotOptions = (entrepots?.data || []).map((e: any) => ({
    label: `${e.name} (${e.location})`,
    value: e._id,
  }));

  const destEntrepotOptions = (entrepots?.data || []).map((e: any) => ({
    label: `${e.name} (${e.location})`,
    value: e._id,
    disabled: e._id === selectedSourceEntrepot,
  }));

  const formConfig: FormConfig = {
    numberCols: 2,
    groups: [
      {
        fields: [
          {
            name: "sourceEntrepot",
            type: "select",
            label: t("Entrepôt source"),
            options: sourceEntrepotOptions,
            isRequired: true,
            onChange: (value: string) => setSelectedSourceEntrepot(value),
          },
          {
            name: "destEntrepot",
            type: "select",
            label: t("Entrepôt destination"),
            options: destEntrepotOptions,
            isRequired: true,
          },
        ],
      },
      {
        fields: [
          {
            name: "products",
            type: "product",
            withLots: true,
            sourceEntrepotId: selectedSourceEntrepot,
          },
        ],
      },
    ],

    submitButtonText: t("Confirmer"),
    hasResetButton: false,

    onSubmit: async (data: any) => {
      try {
        const selectedProducts = data.products
          .filter(
            (p: any) => p && p.selected === true && Number(p.quantity) > 0,
          )
          .map((p: any) => ({
            productId: p.productId,
            quantity: Number(p.quantity),
            allocatedFromLots: p.allocatedFromLots || [], // Include lot allocations
          }));

        if (selectedProducts.length === 0) {
          toast.error(
            t("Veuillez sélectionner au moins un produit avec une quantité"),
          );
          return;
        }

        const payload = {
          entrepotDepartId: data.sourceEntrepot,
          entrepotDestinationId: data.destEntrepot,
          products: selectedProducts,
        };

        console.log("Moving stock with payload:", payload);

        await toast.promise(moveStock.mutateAsync(payload as any), {
          loading: t("Enregistrement du mouvement..."),
          success: t("Mouvement de stock enregistré avec succès"),
          error: (err: any) => {
            return err.response?.data?.message || t("Erreur serveur");
          },
        });

        setTimeout(() => {
          router.push("/stockage-logistique");
        }, 2000);
      } catch (error) {
        console.error(error);
      }
    },
  };

  return (
    <Restricted
      permission={PERMISSIONS.STOCKAGE_LOGISTIQUE.MOVE_STOCK}
      showFallback={true}
    >
      <FormBuilder ref={formRef} {...formConfig} />;
    </Restricted>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("Mouvement de stock"),
})(MoveStockPage);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
    revalidate: 60,
  };
}

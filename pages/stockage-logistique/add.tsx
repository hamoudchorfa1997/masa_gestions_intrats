// import React, { useRef } from "react";
import { FormBuilder } from "@/components/forms";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import type { FormConfig } from "@/components/forms/types";
import { useTranslation } from "react-i18next";

// ✅ hook pour charger les entrepôts
import { useEntrepots } from "@/lib/api/hooks/useEntrepots";
import { useEffect, useRef, useState } from "react";
import moveStock from "../api/stockage-logistique/move-stock";
import { useMoveStock } from "@/lib/api/hooks/useStock";
import toast from "react-hot-toast";

function AddNewMoveStock() {
  const router = useRouter();
  const formRef = useRef<any>(null);
  const { t } = useTranslation();
  const [destinationOptions, setDestinationOptions] = useState<
    Array<{ label: string; value: string }>
  >([]);
  const { data: entrepots, isLoading } = useEntrepots();
  const moveStock = useMoveStock();
  useEffect(() => {
    const interval = setInterval(() => {
      const departId = formRef.current?.getValues?.()?.entrepotDepartId;
      if (!departId) return;
      const filteredOptions =
        entrepots?.data
          ?.filter((e) => e._id.toString() !== departId)
          .map((e) => ({
            label: `${e.name} (${e.location})`,
            value: e._id.toString(),
          })) || [];

      setDestinationOptions(filteredOptions);
    }, 200);
    return () => clearInterval(interval);
  }, [entrepots]);

  if (isLoading) {
    return <div className="p-8">{t("Chargement...")}</div>;
  }

  const formConfig: FormConfig = {
    fields: [
      {
        name: "entrepotDepartId",
        type: "select",
        label: t("entrepot.depart"),
        isRequired: true,
        options: entrepots?.data?.map((e) => ({
          label: `${e.name} (${e.location})`,
          value: e._id.toString(),
        })),
      },
      {
        name: "entrepotDestinationId",
        type: "select",
        label: t("entrepot.destination"),
        isRequired: true,
        options: entrepots?.data?.map((e) => ({
          label: `${e.name} (${e.location})`,
          value: e._id.toString(),
          disabled:
            e._id.toString() ===
            formRef.current?.getValues?.()?.entrepotDepartId,
        })),
      },
      {
        name: "products",
        type: "product",
        label: t("product"),
        isRequired: true,
      },
    ],
    onSubmit: async (data) => {
      try {
        const products = data.products
          .filter((p: any) => p.selected)
          .map((p: any) => ({
            productId: p.productId || p._id,
            quantity: Number(p.quantity),
          }));

        const payload = {
          entrepotDepartId: data.entrepotDepartId,
          entrepotDestinationId: data.entrepotDestinationId,
          products: products.map((p: any) => ({
            productId: p.productId,
            quantity: Number(p.quantity),
          })),
        };

        console.log("Payload final :", payload);

        await toast.promise(moveStock.mutateAsync(payload as any), {
          loading: "Enregistrement du mouvement...",
          success: "Mouvement de stock enregistré avec succès",
          error: (err: any) => {
            return err.response?.data?.message || "Erreur serveur";
          },
        });

        router.push("/stockage-logistique");
      } catch (error) {
        console.error(error);
      }
    },
  };

  return (
    <div className="p-8 max-w-[1200px] mx-auto">
      <h1 className="text-2xl font-bold mb-6">{t("Mouvement de stock")}</h1>
      <FormBuilder ref={formRef} {...formConfig} />
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("Mouvement de stock"),
})(AddNewMoveStock);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

import React, { useRef } from "react";
import { FormBuilder } from "@/components/forms";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import type { FormConfig } from "@/components/forms/types";
import {
  useEntrepot,
  useEntrepots,
  useUpdateEntrepot,
} from "@/lib/api/hooks/useEntrepots";
import { useEditDefaultValues } from "@/hooks/useEditDefaultvalues";
import { useTranslation } from "react-i18next";

function EditEntrepot() {
  const router = useRouter();
  const { id } = router.query;
  const formRef = useRef<any>(null);
  const updateMutation = useUpdateEntrepot();
  const { t } = useTranslation();

  const { data: Entrepot, isLoading } = useEntrepot(id as string);
  const isEditMode = Boolean(id);

  const defaultValues = useEditDefaultValues({
    data: Entrepot,
    isEditMode,
    mapper: (Entrepot: any) => ({
      name: Entrepot.name,
      location: Entrepot.location,
    }),
  });

  const formConfig: FormConfig = {
    defaultValues: defaultValues,
    fields: [
      {
        name: "name",
        type: "text",
        label: t("name"),
      },
      {
        name: "location",
        type: "text",
        label: t("location"),
        isRequired: true,
      },
    ],
    submitButtonText: t("actions.edit"),
    onSubmit: async (data) => {
      try {
        await updateMutation.mutateAsync({
          id: id as string,
          data,
        });
        router.push("/settings/warehouses");
      } catch (error) {
        console.error("Failed to update product", error);
      }
    },
  };

  if (isLoading) {
    return (
      <div className="p-8 max-w-[1200px] mx-auto">
        <p>Chargement...</p>
      </div>
    );
  }

  if (!Entrepot) {
    return (
      <div className="p-8 max-w-[1200px] mx-auto">
        <p>Entrepots non trouvé</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-[1200px] mx-auto">
      <h1 className="text-2xl font-bold mb-6">{t("Modifier le produit")}</h1>
      <FormBuilder ref={formRef} {...formConfig} />
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("Modifier un produit"),
})(EditEntrepot);

export const getServerSideProps = async ({
  locale,
}: GetServerSidePropsContext) => {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
};

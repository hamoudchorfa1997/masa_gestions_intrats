import React, { useRef } from "react";
import { FormBuilder } from "@/components/forms";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import type { FormConfig } from "@/components/forms/types";
import { useCreateProduct } from "@/lib/api/hooks/useProduct";
import { useTranslation } from "react-i18next";

function AddNewMoveStock() {
  const router = useRouter();
  const formRef = useRef<any>(null);
  const createMutation = useCreateProduct();
  const { t } = useTranslation();

  const formConfig: FormConfig = {
    fields: [
      {
        name: "name",
        type: "text",
        label: t("name"),
        isRequired: true,
        validation: {
          refine: [
            {
              condition: (value) => value === "fati",
              message: t("Le nom doit être 'fati'"),
            },
          ],
        },
      },
      {
        name: "products",
        type: "product",
        label: t("product"),
        isRequired: true,
      },
    ],
    onSubmit: async (data) => {
      console.log("Form data submitted:", data);
    },
  };

  return (
    <div className="p-8 max-w-[1200px] mx-auto">
      <h1 className="text-2xl font-bold mb-6">{t("Ajouter Produit")}</h1>
      <FormBuilder ref={formRef} {...formConfig} />
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("product"),
})(AddNewMoveStock);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

import React, { useRef } from "react";
import { FormBuilder } from "@/components/forms";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { useCreateFournisseur } from "@/lib/api/hooks/useFournisseurs";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import { ChevronRight } from "lucide-react";
import type { FormConfig } from "@/components/forms/types";
import { useCreateProduct } from "@/lib/api/hooks/useProduct";
import { useTranslation } from "react-i18next";

function AddProduct() {
  const router = useRouter();
  const formRef = useRef<any>(null);
  const createMutation = useCreateProduct();
  const {t }= useTranslation();

  const formConfig: FormConfig = {
    fields: [
      {
        name: "name",
        type: "text",
        label: t("name"),
        isRequired: true,
      },
      {
        name: "unit",
        type: "text",
        label: t("unit"),
        isRequired: true,
      },
      {
        name: "capacityHa",
        type: "number",
        label: t("capacite Poduit Par Hictar"),
        isRequired: true,
      },
     
      
    ],    
    onSubmit: async (data) => {
      try {
        await createMutation.mutateAsync(data);
        router.push("/administration/settings ");
      } catch (error) {
        console.error("Failed to create product", error);
      }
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
})(AddProduct);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

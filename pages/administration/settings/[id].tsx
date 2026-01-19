import React, { useRef } from "react";
import { FormBuilder } from "@/components/forms";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { useCreateFournisseur } from "@/lib/api/hooks/useFournisseurs";
import { GetServerSideProps, GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import { ChevronRight } from "lucide-react";
import type { FormConfig } from "@/components/forms/types";
import { useCreateProduct, useUpdateProduct } from "@/lib/api/hooks/useProduct";

function AddProduct() {
  const router = useRouter();
  const formRef = useRef<any>(null);
  const createMutation = useUpdateProduct();

  const formConfig: FormConfig = {
    fields: [
      {
        name: "name",
        type: "text",
        label: "Nom",
        placeholder: "Ex: ABC Supplies",
        isRequired: true,
      },
      {
        name: "unit",
        type: "text",
        label: "unit",
        placeholder: "Ex: ABC Supplies",
        isRequired: true,
      },
      
    ],
    submitButtonText: "Créer",
    onSubmit: async (data) => {
      try {
        await createMutation.mutateAsync(data);
        router.push("administration/settings ");
      } catch (error) {
        console.error("Failed to create product", error);
      }
    },
  };

  return (
    <div className="p-8 max-w-[1200px] mx-auto">
      <h1 className="text-2xl font-bold mb-6">Ajouter un produit</h1>
      <FormBuilder ref={formRef} {...formConfig} />
    </div>
  );
}

export default withAppLayout({
  headerTitle: () => "Produit",
})(AddProduct);

export const  getServerSideProps:GetServerSideProps=async({ locale })=>{
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

import React, { useRef } from "react";
import { FormBuilder } from "@/components/forms";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { useCreateFournisseur } from "@/lib/api/hooks/useFournisseurs";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import { ChevronRight } from "lucide-react";
import type { FormConfig } from "@/components/forms/types";

function AddFournisseur() {
  const router = useRouter();
  const formRef = useRef<any>(null);
  const createMutation = useCreateFournisseur();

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
        name: "address",
        type: "text",
        label: "Adresse",
        placeholder: "Ex: 123 Rue de Commerce",
        isRequired: true,
      },
      {
        name: "country",
        type: "text",
        label: "Pays",
        placeholder: "Ex: Mauritanie",
        isRequired: true,
      },
    ],
    submitButtonText: "Créer",
    onSubmit: async (data) => {
      try {
        await createMutation.mutateAsync(data);
        router.push("/approvisionnement/fournisseurs");
      } catch (error) {
        console.error("Failed to create fournisseur", error);
      }
    },
  };

  return (
    <div className="p-8 max-w-[1200px] mx-auto">
      <h1 className="text-2xl font-bold mb-6">Ajouter un fournisseur</h1>
      <FormBuilder ref={formRef} {...formConfig} />
    </div>
  );
}

export default withAppLayout({
  headerTitle: () => "Fournisseurs",
})(AddFournisseur);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

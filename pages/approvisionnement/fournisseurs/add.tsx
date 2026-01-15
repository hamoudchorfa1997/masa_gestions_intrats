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
    numberCols: 2,
    groups: [
      {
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
      },
    ],
    submitButtonText: "Créer",
    hasResetButton: false,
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

      <div className="flex justify-end gap-4 mt-12">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-8 py-2.5 border border-gray-300 rounded-lg text-gray-600 font-medium hover:bg-gray-50"
        >
          Annuler
        </button>

        <button
          type="submit"
          form="form-builder"
          className="bg-green-600 text-white px-8 py-2.5 rounded-lg font-medium flex items-center gap-2 hover:bg-green-700"
        >
          Créer <ChevronRight size={18} />
        </button>
      </div>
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

import React, { useRef, useEffect } from "react";
import { FormBuilder } from "@/components/forms";
import { withAppLayout } from "@/components/layout/withAppLayout";
import {
  useFournisseur,
  useUpdateFournisseur,
} from "@/lib/api/hooks/useFournisseurs";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import { ChevronRight } from "lucide-react";
import type { FormConfig } from "@/components/forms/types";

function EditFournisseur() {
  const router = useRouter();
  const { id } = router.query;
  const formRef = useRef<any>(null);
  const updateMutation = useUpdateFournisseur();

  const { data: fournisseur, isLoading } = useFournisseur(id as string);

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
    submitButtonText: "Mettre à jour",
    hasResetButton: false,
    onSubmit: async (data) => {
      try {
        await updateMutation.mutateAsync({
          id: id as string,
          data,
        });
        router.push("/approvisionnement/fournisseurs");
      } catch (error) {
        console.error("Failed to update fournisseur", error);
      }
    },
  };

  // Set form values when data is loaded
  useEffect(() => {
    if (fournisseur && formRef.current) {
      formRef.current.reset({
        name: fournisseur.name,
        address: fournisseur.address,
        country: fournisseur.country,
      });
    }
  }, [fournisseur]);

  if (isLoading) {
    return (
      <div className="p-8 max-w-[1200px] mx-auto">
        <p>Chargement...</p>
      </div>
    );
  }

  if (!fournisseur) {
    return (
      <div className="p-8 max-w-[1200px] mx-auto">
        <p>Fournisseur non trouvé</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-[1200px] mx-auto">
      <h1 className="text-2xl font-bold mb-6">Modifier le fournisseur</h1>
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
          Mettre à jour <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}


export default withAppLayout({
  headerTitle: () => "Modifier Fournisseur",
})(EditFournisseur);

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

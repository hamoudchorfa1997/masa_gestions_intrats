import React, { useRef, useEffect } from "react";
import { FormBuilder } from "@/components/forms";
import { withAppLayout } from "@/components/layout/withAppLayout";
import {
  useBeneficiaire,
  useUpdateBeneficiaire,
} from "@/lib/api/hooks/useBeneficiaires";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import { ChevronRight } from "lucide-react";
import type { FormConfig } from "@/components/forms/types";

function EditBeneficiaire() {
  const router = useRouter();
  const { id } = router.query;
  const formRef = useRef<any>(null);
  const updateMutation = useUpdateBeneficiaire();

  const { data: beneficiaire, isLoading } = useBeneficiaire(id as string);

  const formConfig: FormConfig = {
    numberCols: 2,
    groups: [
      {
        fields: [
          {
            name: "nni",
            type: "text",
            label: "NNI",
            placeholder: "1234567890",
            isRequired: true,
            maxLength: 10,
          },
          {
            name: "gender",
            type: "select",
            label: "Genre",
            options: [
              { label: "Masculin", value: "M" },
              { label: "Féminin", value: "F" },
            ],
            isRequired: true,
          },
          {
            name: "nameFr",
            type: "text",
            label: "Nom (Français)",
            placeholder: "Ex: Mohamed Ali",
            isRequired: true,
          },
          {
            name: "nameAr",
            type: "text",
            label: "Nom (Arabe)",
            placeholder: "محمد علي",
            isRequired: true,
          },
          {
            name: "fatherNameFr",
            type: "text",
            label: "Nom du père (Français)",
            placeholder: "Ex: Ahmed",
            isRequired: true,
          },
          {
            name: "fatherNameAr",
            type: "text",
            label: "Nom du père (Arabe)",
            placeholder: "أحمد",
            isRequired: true,
          },
          {
            name: "dateOfBirth",
            type: "date",
            label: "Date de naissance",
            isRequired: true,
          },
          {
            name: "phoneNumber",
            type: "tel",
            label: "Numéro de téléphone",
            placeholder: "Ex: 22123456",
          },
          {
            name: "placeOfBirthFr",
            type: "text",
            label: "Lieu de naissance (Français)",
            placeholder: "Ex: Nouakchott",
            isRequired: true,
          },
          {
            name: "placeOfBirthAr",
            type: "text",
            label: "Lieu de naissance (Arabe)",
            placeholder: "نواكشوط",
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
          data: {
            ...data,
            dateOfBirth: new Date(data.dateOfBirth),
          },
        });
        router.push("/approvisionnement/beneficiaires");
      } catch (error) {
        console.error("Failed to update beneficiaire", error);
      }
    },
  };

  // Set form values when data is loaded
  useEffect(() => {
    if (beneficiaire && formRef.current) {
      formRef.current.reset({
        nni: beneficiaire.nni,
        nameFr: beneficiaire.nameFr,
        nameAr: beneficiaire.nameAr,
        fatherNameFr: beneficiaire.fatherNameFr,
        fatherNameAr: beneficiaire.fatherNameAr,
        gender: beneficiaire.gender,
        dateOfBirth: beneficiaire.dateOfBirth
          ? new Date(beneficiaire.dateOfBirth).toISOString().split("T")[0]
          : "",
        placeOfBirthFr: beneficiaire.placeOfBirthFr,
        placeOfBirthAr: beneficiaire.placeOfBirthAr,
        phoneNumber: beneficiaire.phoneNumber || "",
      });
    }
  }, [beneficiaire]);

  if (isLoading) {
    return (
      <div className="p-8 max-w-[1200px] mx-auto">
        <p>Chargement...</p>
      </div>
    );
  }

  if (!beneficiaire) {
    return (
      <div className="p-8 max-w-[1200px] mx-auto">
        <p>Bénéficiaire non trouvé</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-[1200px] mx-auto">
      <h1 className="text-2xl font-bold mb-6">Modifier le bénéficiaire</h1>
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
  headerTitle: () => "Modifier Bénéficiaire",
})(EditBeneficiaire);

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

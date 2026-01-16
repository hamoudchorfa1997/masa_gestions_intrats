import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "next-i18next";
import React, { useState } from "react";
import { ArrowRight, FileSpreadsheet } from "lucide-react";
import { FormBuilder, FormConfig } from "@/components/forms";

function AddBeneficiaires() {
  const { t } = useTranslation("common");
 
  const formConfig: FormConfig = {
    numberCols: 2,
    groups: [
      {
        fields: [
          {
            name: "centre",
            type: "select",
            label: "Centre",
            options: [
              { label: "Centre 1", value: "centre1" },
              { label: "Centre 2", value: "centre2" },
            ],
            isRequired: true,
          },
          {
            name: "nni",
            type: "text",
            label: "NNI",
            isRequired: true,
            minLength: 10,
            maxLength: 10,

          },
          {
            name: "telephone",
            type: "text",
            label: "Téléphone",
          },
          {
            name: "date",
            type: "date",
            label: "Date",
          },
        ],
      },
      {
        fields: [
          {
            name: "ureaSelected",
            type: "product",
            headerTitle: {
              left: t("approvisionnement.product"),
              right: t("approvisionnement.quantity"),
            },
            label: "Urée",
            product: {
              label: "Urée",
              unit: "Kg",
              quantityName: "ureaQuantity",
            },
          },
          {
            name: "dapSelected",
            type: "product",
            label: "DAP",
            product: {
              label: "DAP",
              unit: "Kg",
              quantityName: "dapQuantity",
            },
          },
        ],
      },
    ],
    onSubmit: (data: any) => {
      console.log("Form data submitted:", data);
    },
    submitButtonText: "Enregistrer",
    hasResetButton: true,
    resetButtonText: "Annuler",
  };



  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-xl font-semibold mb-6">Liste des bénéficiaires</h1>

        <div className="bg-white rounded-lg shadow-sm">
          {/* Section Upload Excel */}
          <div className="p-8">
            <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg py-12 text-center">
              <div className="flex flex-col items-center gap-3">
                <div className="p-3 bg-white rounded-lg shadow-sm">
                  <FileSpreadsheet className="w-10 h-10 text-gray-400" />
                </div>
                <p className="text-gray-700 text-sm">
                  Glissez-déposez{" "}
                  <span className="font-medium">
                    votre fichier Excel ici, ou cliquez
                  </span>
                </p>
                <p className="text-gray-500 text-sm">
                  pour télécharger la liste des bénéficiaires
                </p>
              </div>
            </div>
          </div>

          {/* Séparateur OR */}
          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center px-8">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center">
              <span className="bg-white px-4 text-sm text-gray-500">OR</span>
            </div>
          </div>

          <FormBuilder
            {...formConfig}
          />
        </div>
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.beneficiaires"),
})(AddBeneficiaires);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

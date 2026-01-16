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

          {/* Formulaire et Tableau */}
          {/* <div className="p-8 pt-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Les centres
                  </label>
                  <select
                    value={centreSelected}
                    onChange={(e) => setCentreSelected(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="">Sélectionner le Centre</option>
                    <option value="centre1">Centre 1</option>
                    <option value="centre2">Centre 2</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    NNI
                  </label>
                  <input
                    type="text"
                    value={nni}
                    onChange={(e) => setNni(e.target.value)}
                    placeholder="Entrez NNI"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Téléphone
                  </label>
                  <input
                    type="text"
                    value={telephone}
                    onChange={(e) => setTelephone(e.target.value)}
                    placeholder="Entrez NNI"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date
                  </label>
                  <input
                    type="text"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    placeholder="Entrez NNI"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="grid grid-cols-2 gap-4 mb-3 pb-3 border-b border-gray-300">
                    <div className="text-sm font-medium text-gray-700">
                      Produit
                    </div>
                    <div className="text-sm font-medium text-gray-700 text-right">
                      Quantité
                    </div>
                  </div>

                  <div className="space-y-3">
                    {produits.map((produit) => (
                      <div
                        key={produit.id}
                        className="grid grid-cols-2 gap-4 items-center"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={produit.checked}
                            onChange={() => handleCheckboxChange(produit.id)}
                            className="w-5 h-5 text-green-600 border-gray-300 rounded focus:ring-green-500"
                          />
                          <span className="text-sm text-gray-700">
                            {produit.nom}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 justify-end">
                          <input
                            type="text"
                            value={produit.quantite}
                            onChange={(e) =>
                              handleQuantiteChange(produit.id, e.target.value)
                            }
                            disabled={!produit.checked}
                            className="w-28 px-3 py-1.5 border border-gray-300 rounded text-sm text-right disabled:bg-gray-100 disabled:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                          />
                          {produit.unite && (
                            <span className="text-sm text-gray-600 w-8">
                              {produit.unite}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div> */}

          {/* Boutons d'action */}
          {/* <div className="px-8 pb-8 flex justify-end gap-3">
            <button
              onClick={() => window.history.back()}
              className="px-6 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="px-6 py-2 bg-green-700 text-white rounded-md text-sm font-medium hover:bg-green-800 transition-colors flex items-center gap-2"
            >
              Enregistrer
              <ArrowRight className="w-4 h-4" />
            </button>
          </div> */}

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

import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "next-i18next";
import React, { useState } from "react";
import { ArrowRight } from "lucide-react";

function AddBeneficiaires() {
  const { t } = useTranslation("common");
  const [nni, setNni] = useState("");
  const [beneficiaireData, setBeneficiaireData] = useState<any>(null);

  const handleSearch = () => {
    // Simulation de recherche - remplacer par un vrai appel API
    setBeneficiaireData({
      prenom: "Ahmed",
      nom: "Mohammed",
      dateNaissance: "12 / 9 / 1980",
      lieuNaissance: "Nouakchott",
      region: "Nouakchott",
      campagneAgricole: "Campagne Agricole 2024-2025",
      produits: [
        { nom: "DAP", quantite: "176 Kg", prix: "12000 MRU" },
        { nom: "Propanil", quantite: "54 L", prix: "9300 MRU" },
        { nom: "2.4D", quantite: "35 L", prix: "17000 MRU" },
      ],
      total: "38,300 MRU",
    });
  };

  const handleSubmit = () => {
    // Logique d'enregistrement
    console.log("Enregistrement du bénéficiaire");
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">
        {t("beneficiaires.newBeneficiary")}
      </h1>

      <div className="bg-white rounded-lg shadow p-6">
        {/* Champ NNI */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">
            {t("beneficiaires.nni")}
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={nni}
              onChange={(e) => setNni(e.target.value)}
              placeholder="13013045342"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <button
              onClick={handleSearch}
              className="px-4 py-2 bg-green-50 hover:bg-gray-300 rounded-md transition-colors"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Informations du bénéficiaire */}
        {beneficiaireData && (
          <div className="border rounded-lg p-6 bg-gray-50">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Colonne gauche - Informations personnelles */}
              <div className="space-y-3">
                <div>
                  <span className="text-sm text-gray-600">
                    {t("beneficiaires.firstName")} :{" "}
                  </span>
                  <span className="font-medium">{beneficiaireData.prenom}</span>
                </div>
                <div>
                  <span className="text-sm text-gray-600">
                    {t("beneficiaires.lastName")} :{" "}
                  </span>
                  <span className="font-medium">{beneficiaireData.nom}</span>
                </div>
                <div>
                  <span className="text-sm text-gray-600">
                    {t("beneficiaires.birthDate")} :{" "}
                  </span>
                  <span className="font-medium">
                    {beneficiaireData.dateNaissance}
                  </span>
                </div>
                <div>
                  <span className="text-sm text-gray-600">
                    {t("beneficiaires.birthPlace")} :{" "}
                  </span>
                  <span className="font-medium">
                    {beneficiaireData.lieuNaissance}
                  </span>
                </div>
                <div>
                  <span className="text-sm text-gray-600">
                    {t("beneficiaires.region")} :{" "}
                  </span>
                  <span className="font-medium">{beneficiaireData.region}</span>
                </div>
                <div>
                  <span className="text-sm text-gray-600">
                    {t("beneficiaires.agriculturalCampaign")} :{" "}
                  </span>
                  <span className="font-medium">
                    {beneficiaireData.campagneAgricole}
                  </span>
                </div>
              </div>

              {/* Colonne droite - Tableau des produits */}
              <div className="bg-white rounded-lg p-4">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="text-left py-2 px-3 text-sm font-medium text-gray-700">
                        {t("beneficiaires.product")}
                      </th>
                      <th className="text-left py-2 px-3 text-sm font-medium text-gray-700">
                        {t("beneficiaires.quantity")}
                      </th>
                      <th className="text-left py-2 px-3 text-sm font-medium text-gray-700">
                        {t("beneficiaires.price")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {beneficiaireData.produits.map(
                      (produit: any, index: number) => (
                        <tr key={index} className="border-b">
                          <td className="py-2 px-3 text-sm">{produit.nom}</td>
                          <td className="py-2 px-3 text-sm">
                            {produit.quantite}
                          </td>
                          <td className="py-2 px-3 text-sm">{produit.prix}</td>
                        </tr>
                      )
                    )}
                    <tr className="bg-green-50 font-medium">
                      <td colSpan={2} className="py-2 px-3 text-sm text-right">
                        {t("beneficiaires.total")} :
                      </td>
                      <td className="py-2 px-3 text-sm">
                        {beneficiaireData.total}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Boutons d'action */}
        <div className="flex justify-end gap-4 mt-6">
          <button
            onClick={() => window.history.back()}
            className="px-6 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            {t("beneficiaires.cancel")}
          </button>
          <button
            onClick={handleSubmit}
            className="px-6 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors flex items-center gap-2"
          >
            {t("beneficiaires.save")}
            <ArrowRight className="w-4 h-4" />
          </button>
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

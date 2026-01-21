import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "next-i18next";
import { ArrowRight, FileSpreadsheet } from "lucide-react";
import { FormBuilder, FormConfig } from "@/components/forms";
import { useCreateBeneficiaire } from "@/lib/api/hooks/useBeneficiaire";
import { toast } from "@/hooks/use-toast";
import { useRouter } from "next/router";

function AddBeneficiaires() {
  const { t } = useTranslation("common");
  const router = useRouter();
  const createBeneficiaire = useCreateBeneficiaire();

 
  const formConfig: FormConfig = {
    numberCols: 2,
    groups: [
      {
        fields: [
          {
            name: "campaignId",
            type: "select",
            label: "Campagne",
            options: [
              { label: "Campagne 1", value: "6967bd6352da06db79093c9d" },
              { label: "Campagne 2", value: "696a6bb981f3e9d4413cd342" },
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
            name: "phoneNumber",
            type: "text",
            label: "Téléphone",
          },
          {
            name: "dateAdded",
            type: "date",
            label: "Date",
          },
        ],
      },
      {
        fields: [
          {
            name: "products",
            type: "product",
          },
        ],
      },
    ],
    onSubmit: async (data: any) => {

      const filtredProducts =
        data.products
          ?.filter((p: any) => p.selected)
          .map((p: any) => ({
            productId: p.productId,
            quantity: p.quantity,
          })) || [];

      try {
        await createBeneficiaire.mutateAsync({
          nni: data.nni,
          phoneNumber: data.phoneNumber,
          dateAdded: data.dateAdded,
          products: filtredProducts,
          campaignId: data.campaignId,
        });

        toast({
          title: "Succès",
          description: "Bénéficiaire ajouté avec succès",
          
        });

        // Rediriger vers la liste des bénéficiaires
        router.push("/approvisionnement/beneficiaires");
      } catch (error: any) {
        toast({
          title: "Erreur",
          description:
            error.response?.data?.message ||
            "Erreur lors de l'ajout du bénéficiaire",
          variant: "destructive",
        });
      }
    },
    submitButtonText: "Enregistrer",
    hasResetButton: true,
    resetButtonText: "Annuler",
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-xl font-semibold mb-6">Ajouter un bénéficiaire</h1>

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

          <FormBuilder {...formConfig} />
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

import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "next-i18next";
import { FileSpreadsheet } from "lucide-react";
import { FormBuilder, FormConfig } from "@/components/forms";
import { useCreateBeneficiaire } from "@/lib/api/hooks/useBeneficiaire";
import toast from "react-hot-toast";
import { useRouter } from "next/router";
import { useCampagnes, useCampagne } from "@/lib/api/hooks/useCampagnes";
import { useEffect, useState, useMemo } from "react";

function AddBeneficiaireCommercialisation() {
  const { t } = useTranslation("common");
  const router = useRouter();
  const { campaignId } = router.query;
  const createBeneficiaire = useCreateBeneficiaire();
  const { data: campaignsData } = useCampagnes();
  const { data: campaignData } = useCampagne(campaignId as string);
  const [currentCampaign, setCurrentCampaign] = useState<any>(null);

  // Find the current campaign - prefer direct fetch over list
  useEffect(() => {
    if (campaignData) {
      setCurrentCampaign(campaignData);
    } else if (campaignsData?.data && campaignId) {
      const campaign = campaignsData.data.find(
        (c: any) => c._id === campaignId,
      );
      setCurrentCampaign(campaign);
    }
  }, [campaignsData, campaignId, campaignData]);

  // Extract product IDs from campaign settings
  const campaignProductIds = useMemo(() => {
    if (!currentCampaign?.settings) return [];
    return currentCampaign.settings.map(
      (s: any) => s.productId?._id?.toString() || s.productId?.toString(),
    );
  }, [currentCampaign]);

  const formConfig: FormConfig = {
    numberCols: 2,
    defaultValues: {
      dateAdded: new Date().toISOString().split("T")[0],
    },
    groups: [
      {
        fields: [
          {
            name: "nni",
            type: "text",
            label: "NNI",
            isRequired: true,
            validation: {
              minLength: {
                value: 10,
                message: "Le NNI doit contenir 10 chiffres",
              },
              maxLength: {
                value: 10,
                message: "Le NNI doit contenir 10 chiffres",
              },
              pattern: {
                value: /^\d{10}$/,
                message: "Le NNI doit contenir exactement 10 chiffres",
              },
              custom: (value: string) => {
                if (!value) return "Le NNI est requis";
                if (value.length !== 10)
                  return "Le NNI doit contenir 10 chiffres";
                if (!/^\d+$/.test(value))
                  return "Le NNI ne doit contenir que des chiffres";

                // Skip strict validation in development if SKIP_NNI_VALIDATION is set
                if (process.env.NEXT_PUBLIC_SKIP_NNI_VALIDATION === "true") {
                  return true;
                }

                const nniNumber = Number(value);
                if (nniNumber % 97 !== 1) {
                  return "NNI invalide. Veuillez vérifier le numéro (formule: NNI % 97 = 1)";
                }
                return true;
              },
            },
          },
          {
            name: "phoneNumber",
            type: "text",
            label: t("beneficiary.phone"),
          },
          {
            name: "dateAdded",
            type: "date",
            label: t("beneficiary.date_added"),
          },
        ],
      },
      {
        fields: [
          {
            name: "products",
            type: "product",
            campaignProductIds: campaignProductIds,
          },
        ],
      },
    ],
    onSubmit: async (data: any) => {
      if (!campaignId) {
        toast.error("Aucune campagne sélectionnée");
        return;
      }

      // Filter and validate products
      const filtredProducts =
        data.products
          ?.filter((p: any) => p.selected)
          .map((p: any) => ({
            productId: p.productId,
            quantity: Number(p.quantity),
          })) || [];

      // Check if at least one product is selected
      if (filtredProducts.length === 0) {
        toast.error("Veuillez sélectionner au moins un produit");
        return;
      }

      // Check if all selected products have quantity > 0
      const hasInvalidQuantity = filtredProducts.some(
        (p: any) => !p.quantity || p.quantity <= 0,
      );
      if (hasInvalidQuantity) {
        toast.error(
          "Tous les produits sélectionnés doivent avoir une quantité supérieure à zéro",
        );
        return;
      }

      try {
        const payload = {
          nni: data.nni,
          phoneNumber: data.phoneNumber,
          dateAdded: data.dateAdded,
          products: filtredProducts,
          campaignId: campaignId as string,
        };

        await toast.promise(createBeneficiaire.mutateAsync(payload), {
          loading: t("actions.loading_creation"),
          success: t("actions.record_created"),
          error: t("actions.creation_error"),
        });

        await router.push("/commercialisation/liste");
      } catch (error) {
        console.error("Erreur détaillée:", error);
      }
    },
    submitButtonText: t("common.save"),
    hasResetButton: true,
    resetButtonText: t("common.cancel"),
  };

  if (!campaignId) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
            <p className="text-yellow-800 text-lg font-medium">
              Aucune campagne sélectionnée
            </p>
            <p className="text-yellow-600 mt-2">
              Veuillez retourner à la liste des bénéficiaires.
            </p>
            <button
              onClick={() => router.push("/commercialisation/liste")}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Retour à la liste
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Wait for campaign data to load before showing the form
  if (!currentCampaign) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center p-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1A4D45]"></div>
            <span className="ml-3 text-gray-600">
              Chargement de la campagne...
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-xl font-semibold">{t("beneficiary.add")}</h1>
          {currentCampaign && (
            <div className="text-sm text-gray-600">
              <span className="font-medium">
                {t("common.campaign.agricole")}:
              </span>{" "}
              {currentCampaign.name}
            </div>
          )}
        </div>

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
              <span className="bg-white px-4 text-sm text-gray-500">OU</span>
            </div>
          </div>

          <FormBuilder {...formConfig} />
        </div>
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("beneficiary.add"),
})(AddBeneficiaireCommercialisation);

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

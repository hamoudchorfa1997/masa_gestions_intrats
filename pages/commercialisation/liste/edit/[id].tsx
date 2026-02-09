import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "next-i18next";
import { FormBuilder, FormConfig } from "@/components/forms";
import { useUpdateBeneficiaire } from "@/lib/api/hooks/useBeneficiaire";
import toast from "react-hot-toast";
import { useRouter } from "next/router";
import {
  useCampagnes,
  useCampagne,
  useCampagneBeneficiaires,
} from "@/lib/api/hooks/useCampagnes";
import { useEffect, useState, useMemo } from "react";

function EditBeneficiaire() {
  const { t } = useTranslation("common");
  const router = useRouter();
  const { id, campaignId } = router.query;
  const updateBeneficiaire = useUpdateBeneficiaire();
  const { data: campaignsData } = useCampagnes();
  const { data: campaignData } = useCampagne(campaignId as string);
  const { data: beneficiairesData } = useCampagneBeneficiaires(
    campaignId as string,
  );
  const [currentCampaign, setCurrentCampaign] = useState<any>(null);
  const [beneficiaire, setBeneficiaire] = useState<any>(null);

  // Find the current campaign - prefer beneficiairesData.campaign or direct fetch
  useEffect(() => {
    if (beneficiairesData?.campaign) {
      setCurrentCampaign(beneficiairesData.campaign);
    } else if (campaignData) {
      setCurrentCampaign(campaignData);
    } else if (campaignsData?.data && campaignId) {
      const campaign = campaignsData.data.find(
        (c: any) => c._id === campaignId,
      );
      setCurrentCampaign(campaign);
    }
  }, [campaignsData, campaignId, campaignData, beneficiairesData]);

  // Extract product IDs from campaign settings
  const campaignProductIds = useMemo(() => {
    if (!currentCampaign?.settings) return [];
    return currentCampaign.settings.map(
      (s: any) => s.productId?._id?.toString() || s.productId?.toString(),
    );
  }, [currentCampaign]);

  // Find the beneficiary
  useEffect(() => {
    if (beneficiairesData?.beneficiaires && id) {
      const found = beneficiairesData.beneficiaires.find(
        (b: any) => b._id === id,
      );
      setBeneficiaire(found);
    }
  }, [beneficiairesData, id]);

  const formConfig: FormConfig | null = useMemo(() => {
    if (!beneficiaire) return null;

    return {
      numberCols: 2,
      groups: [
        {
          fields: [
            {
              name: "nni",
              type: "text",
              label: "NNI",
              isRequired: false,
              isReadOnly: true,
              defaultValue: beneficiaire?.beneficiaireId?.nni || "",
            },
            {
              name: "phoneNumber",
              type: "text",
              label: t("beneficiary.phone"),
              defaultValue:
                beneficiaire?.telephone ||
                beneficiaire?.beneficiaireId?.phoneNumber ||
                "",
            },
            {
              name: "dateAdded",
              type: "date",
              label: t("beneficiary.date_added"),
              defaultValue: beneficiaire?.dateAdded
                ? new Date(beneficiaire.dateAdded)
                : new Date(),
            },
          ],
        },
        {
          fields: [
            {
              name: "products",
              type: "product",
              isRequired: false,
              campaignProductIds: campaignProductIds,
              defaultValue:
                beneficiaire?.productsAllocated?.map((p: any) => ({
                  productId: p.productId?._id,
                  quantity: p.quantity,
                  selected: true,
                })) || [],
            },
          ],
        },
      ],
      defaultValues: {
        nni: beneficiaire?.beneficiaireId?.nni || "",
        phoneNumber:
          beneficiaire?.telephone ||
          beneficiaire?.beneficiaireId?.phoneNumber ||
          "",
        dateAdded: beneficiaire?.dateAdded
          ? new Date(beneficiaire.dateAdded)
          : new Date(),
        products:
          beneficiaire?.productsAllocated?.map((p: any) => ({
            productId: p.productId?._id,
            quantity: p.quantity,
            selected: true,
          })) || [],
      },
      onSubmit: async (data: any) => {
        if (!id || !campaignId) {
          toast.error("Données manquantes");
          return;
        }

        const filtredProducts =
          data.products
            ?.filter((p: any) => p.selected)
            .map((p: any) => ({
              productId: p.productId,
              quantity: p.quantity,
            })) || [];

        if (filtredProducts.length === 0) {
          toast.error("Veuillez sélectionner au moins un produit");
          return;
        }

        try {
          const payload = {
            phoneNumber: data.phoneNumber,
            dateAdded: data.dateAdded,
            products: filtredProducts,
          };

          await toast.promise(
            updateBeneficiaire.mutateAsync({ id: id as string, data: payload }),
            {
              loading: "Modification en cours...",
              success: "Bénéficiaire modifié avec succès",
              error: "Erreur lors de la modification",
            },
          );

          await router.push("/commercialisation/liste");
        } catch (error) {
          console.error("Erreur détaillée:", error);
        }
      },
      submitButtonText: t("common.save"),
      hasResetButton: true,
      resetButtonText: t("common.cancel"),
      forceEnableSubmit: true, // Override validation to always enable submit button
    };
  }, [
    beneficiaire,
    id,
    campaignId,
    t,
    updateBeneficiaire,
    router,
    campaignProductIds,
  ]);

  if (!id || !campaignId) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
            <p className="text-yellow-800 text-lg font-medium">
              Données manquantes
            </p>
            <p className="text-yellow-600 mt-2">
              Veuillez retourner à la liste des bénéficiaires.
            </p>
            <button
              onClick={() => router.push("/commercialisation/liste")}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Retour à la liste
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!beneficiaire) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-500">{t("common.loading")}</p>
      </div>
    );
  }

  // Wait for campaign to load before showing the form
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

  if (!formConfig) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-500">{t("common.loading")}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-xl font-semibold">
            Modifier le bénéficiaire: {beneficiaire.beneficiaireId?.nameFr}
          </h1>
          {currentCampaign && (
            <div className="text-sm text-gray-600">
              <span className="font-medium">{t("common.campaign")}:</span>{" "}
              {currentCampaign.name}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <FormBuilder {...formConfig} />
        </div>
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => "Modifier le bénéficiaire",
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

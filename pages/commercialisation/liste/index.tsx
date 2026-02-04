import { withAppLayout } from "@/components/layout/withAppLayout";
import { Table } from "@/components/tables";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import React, { useState, useMemo, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  useCampagnes,
  useCampagneBeneficiaires,
} from "@/lib/api/hooks/useCampagnes";
import { useRouter } from "next/router";
import { useLayoutConfig } from "@/context/LayoutContext";
import { BeneficiaireDetailsModal } from "@/components/commercialisation/BeneficiaireDetailsModal";
import {
  useValidateBeneficiaire,
  useAutorisationAchat,
} from "@/lib/api/hooks/useAutorisationAchat";
import {
  Pencil,
  CheckCircle,
  FileText,
  Loader2,
  Eye,
  Banknote,
} from "lucide-react";
import toast from "react-hot-toast";
import { generateAutorisationAchatPDF } from "@/lib/pdf-generator";
import apiClient from "@/lib/api/client";

interface BeneficiaireData {
  _id: string;
  beneficiaireId: {
    _id: string;
    nameFr: string;
    phoneNumber: string;
  };
  telephone: string;
  productsAllocated: Array<{
    productId: {
      _id: string;
      name: string;
      unit: string;
    };
    quantity: number;
  }>;
}

function ListeBeneficiaires() {
  const { t } = useTranslation();
  const router = useRouter();
  const setLayoutConfig = useLayoutConfig();
  const [currentCampaignId, setCurrentCampaignId] = useState<string>("");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [selectedBeneficiaire, setSelectedBeneficiaire] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [validatingIds, setValidatingIds] = useState<Set<string>>(new Set());
  const [generatingPdfIds, setGeneratingPdfIds] = useState<Set<string>>(
    new Set(),
  );
  const [pendingValidation, setPendingValidation] = useState<any>(null);
  const validateBeneficiaire = useValidateBeneficiaire();

  // Fetch campaigns with OPEN status
  const {
    data: campaignsData,
    isLoading: campaignsLoading,
    error: campaignsError,
  } = useCampagnes();

  // Find the current OPEN campaign
  useEffect(() => {
    if (campaignsData?.data) {
      const openCampaign = campaignsData.data.find(
        (c: any) => c.status === "OPEN",
      );
      if (openCampaign) {
        setCurrentCampaignId(String(openCampaign._id));
      }
    }
  }, [campaignsData]);

  // Fetch beneficiaries for the current campaign
  const { data: beneficiairesData, isLoading } =
    useCampagneBeneficiaires(currentCampaignId);

  const beneficiaires = beneficiairesData?.beneficiaires || [];
  const campaign = beneficiairesData?.campaign;

  // Update header title when campaign is loaded
  useEffect(() => {
    if (campaign) {
      setLayoutConfig({
        headerTitle: `${t("navigation.beneficiaries_list")} (${campaign.name})`,
      });
    }
  }, [campaign, t, setLayoutConfig]);

  // Filter beneficiaries based on search
  const filteredBeneficiaires = useMemo(() => {
    if (!search) return beneficiaires;

    const searchLower = search.toLowerCase();
    return beneficiaires.filter((b: any) => {
      const name = b.beneficiaireId?.nameFr?.toLowerCase() || "";
      const phone = (
        b.telephone ||
        b.beneficiaireId?.phoneNumber ||
        ""
      ).toLowerCase();
      return name.includes(searchLower) || phone.includes(searchLower);
    });
  }, [beneficiaires, search]);

  // Calculate pagination
  const paginatedData = useMemo(() => {
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredBeneficiaires.slice(startIndex, endIndex);
  }, [filteredBeneficiaires, page, pageSize]);

  const paginationData = useMemo(
    () => ({
      page: page,
      pageSize: pageSize,
      total: filteredBeneficiaires.length,
      totalPages: Math.ceil(filteredBeneficiaires.length / pageSize),
    }),
    [filteredBeneficiaires, page, pageSize],
  );

  const handleRowClick = (beneficiaire: any) => {
    setSelectedBeneficiaire(beneficiaire);
    setIsModalOpen(true);
  };

  const handleEdit = (e: React.MouseEvent, beneficiaire: any) => {
    e.stopPropagation();
    router.push(
      `/commercialisation/liste/edit/${beneficiaire._id}?campaignId=${currentCampaignId}`,
    );
  };

  const handleView = (e: React.MouseEvent, beneficiaire: any) => {
    e.stopPropagation();
    setSelectedBeneficiaire(beneficiaire);
    setIsModalOpen(true);
  };

  const handlePayment = (e: React.MouseEvent, beneficiaire: any) => {
    e.stopPropagation();
    router.push(
      `/commercialisation/liste/payer/${beneficiaire._id}?campaignId=${currentCampaignId}`,
    );
  };

  const showValidationConfirmation = (
    e: React.MouseEvent,
    beneficiaire: any,
  ) => {
    e.stopPropagation();
    setPendingValidation(beneficiaire);

    toast(
      (t) => (
        <div className="flex flex-col gap-3">
          <div>
            <p className="font-semibold text-gray-900">
              Confirmer la validation
            </p>
            <p className="text-sm text-gray-600 mt-1">
              Valider{" "}
              <span className="font-medium">
                {beneficiaire.beneficiaireId?.nameFr}
              </span>{" "}
              pour l'autorisation d'achat ?
            </p>
          </div>
          <div className="flex gap-2 justify-end">
            <button
              onClick={() => {
                toast.dismiss(t.id);
                setPendingValidation(null);
              }}
              className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
            >
              Annuler
            </button>
            <button
              onClick={() => {
                toast.dismiss(t.id);
                handleValidate(beneficiaire);
              }}
              className="px-3 py-1.5 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-md transition-colors"
            >
              Confirmer
            </button>
          </div>
        </div>
      ),
      {
        duration: 10000,
        position: "top-center",
        style: {
          minWidth: "400px",
        },
      },
    );
  };

  const handleValidate = async (beneficiaire: any) => {
    setValidatingIds((prev) => new Set(prev).add(beneficiaire._id));

    try {
      await toast.promise(validateBeneficiaire.mutateAsync(beneficiaire._id), {
        loading: "Validation en cours...",
        success: "✓ Bénéficiaire validé avec succès",
        error: "Erreur lors de la validation",
      });
    } catch (error) {
      console.error("Error validating beneficiaire:", error);
    } finally {
      setValidatingIds((prev) => {
        const newSet = new Set(prev);
        newSet.delete(beneficiaire._id);
        return newSet;
      });
      setPendingValidation(null);
    }
  };

  const handleGeneratePDF = async (e: React.MouseEvent, beneficiaire: any) => {
    e.stopPropagation();

    setGeneratingPdfIds((prev) => new Set(prev).add(beneficiaire._id));

    try {
      // Fetch the autorisation data
      const response = await apiClient.get("/autorisation-achat", {
        params: {
          beneficiaireId: beneficiaire.beneficiaireId._id,
          campaignId: currentCampaignId,
        },
      });

      if (response.data.data) {
        generateAutorisationAchatPDF(response.data.data);
        toast.success("PDF généré avec succès");
      } else {
        toast.error("Autorisation non trouvée");
      }
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error("Erreur lors de la génération du PDF");
    } finally {
      setGeneratingPdfIds((prev) => {
        const newSet = new Set(prev);
        newSet.delete(beneficiaire._id);
        return newSet;
      });
    }
  };

  // Component to show validation status
  const ValidationStatusCell = ({ beneficiaire }: any) => {
    const { data: autorisationData, isLoading } = useAutorisationAchat(
      beneficiaire.beneficiaireId?._id,
      currentCampaignId,
    );

    if (isLoading) {
      return (
        <div className="flex items-center gap-2">
          <Loader2 className="w-3 h-3 animate-spin text-gray-400" />
          <span className="text-gray-400 text-sm">Chargement...</span>
        </div>
      );
    }

    const isValidated =
      autorisationData?.exists && autorisationData?.data?.isValidated;

    if (isValidated) {
      return (
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200">
          <CheckCircle className="w-3.5 h-3.5 text-green-600" />
          <span className="text-xs font-semibold text-green-700">Validé</span>
        </div>
      );
    }

    return (
      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-yellow-50 to-amber-50 border border-yellow-200">
        <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
        <span className="text-xs font-semibold text-yellow-700">
          En attente
        </span>
      </div>
    );
  };

  // Component for action buttons
  const ActionButtons = ({ beneficiaire }: any) => {
    const { data: autorisationData, isLoading } = useAutorisationAchat(
      beneficiaire.beneficiaireId?._id,
      currentCampaignId,
    );

    const isValidated =
      autorisationData?.exists && autorisationData?.data?.isValidated;
    const isValidating = validatingIds.has(beneficiaire._id);
    const isGeneratingPdf = generatingPdfIds.has(beneficiaire._id);

    return (
      <div className="flex gap-2">
        <button
          onClick={(e) => handleView(e, beneficiaire)}
          className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-all hover:shadow-sm"
          title="Voir les détails"
        >
          <Eye className="w-4 h-4 group-hover:scale-110 transition-transform" />
        </button>

        <button
          onClick={(e) => handleEdit(e, beneficiaire)}
          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all hover:shadow-sm"
          title={t("common.edit")}
        >
          <Pencil className="w-4 h-4" />
        </button>

        {!isValidated ? (
          <button
            onClick={(e) => showValidationConfirmation(e, beneficiaire)}
            disabled={isValidating}
            className="group relative p-2 text-green-600 hover:bg-green-50 rounded-lg transition-all hover:shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            title="Valider le bénéficiaire pour l'autorisation d'achat"
          >
            {isValidating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle className="w-4 h-4 group-hover:scale-110 transition-transform" />
            )}
          </button>
        ) : (
          <>
            <button
              onClick={(e) => handleGeneratePDF(e, beneficiaire)}
              disabled={isGeneratingPdf}
              className="group relative p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-all hover:shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              title="Télécharger l'autorisation d'achat (PDF)"
            >
              {isGeneratingPdf ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FileText className="w-4 h-4 group-hover:scale-110 transition-transform" />
              )}
            </button>

            <button
              onClick={(e) => handlePayment(e, beneficiaire)}
              className="group relative p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-all hover:shadow-sm"
              title="Enregistrer le paiement"
            >
              <Banknote className="w-4 h-4 group-hover:scale-110 transition-transform" />
            </button>
          </>
        )}
      </div>
    );
  };

  const columns = [
    {
      header: t("beneficiary.name"),
      accessorKey: "beneficiaireId.nameFr",
      cell: ({ row }: any) => row.original.beneficiaireId?.nameFr || "-",
    },
    {
      header: t("beneficiary.phone"),
      accessorKey: "telephone",
      cell: ({ row }: any) => {
        const phone =
          row.original.telephone || row.original.beneficiaireId?.phoneNumber;
        return phone || "-";
      },
    },
    {
      header: t("beneficiary.products"),
      cell: ({ row }: any) => {
        const products = row.original.productsAllocated || [];
        if (products.length === 0) return "-";

        return (
          <ul className="list-disc ml-4">
            {products.map((product: any, index: number) => (
              <li key={index}>
                <span className="font-medium">
                  {product.productId?.name || "-"}
                </span>
                <span className="text-gray-600 ml-2">
                  : {product.quantity} {product.productId?.unit || ""}
                </span>
              </li>
            ))}
          </ul>
        );
      },
    },
    {
      header: "Statut",
      cell: ({ row }: any) => (
        <ValidationStatusCell beneficiaire={row.original} />
      ),
    },
    {
      header: "Actions",
      cell: ({ row }: any) => <ActionButtons beneficiaire={row.original} />,
    },
  ];

  if (campaignsLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-500">{t("common.loading")}</p>
      </div>
    );
  }

  if (campaignsError) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <p className="text-red-800 text-lg font-medium">{t("common.error")}</p>
        <p className="text-red-600 mt-2">
          Erreur lors du chargement des campagnes. Veuillez réessayer.
        </p>
      </div>
    );
  }

  if (!currentCampaignId) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
        <p className="text-yellow-800 text-lg font-medium">
          {t("campaign.no_open_campaign")}
        </p>
        <p className="text-yellow-600 mt-2">
          {t("campaign.no_open_campaign_description")}
        </p>
        {campaignsData?.data && (
          <p className="text-sm text-gray-600 mt-4">
            Campagnes disponibles: {campaignsData.data.length}
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      <Table
        columns={columns}
        data={paginatedData}
        loading={isLoading}
        isSearchable={true}
        onSearchChange={setSearch}
        searchValue={search}
        useBackendSearch={false}
        addNewRowButton={true}
        addNewRowButtonHref={`/commercialisation/liste/add?campaignId=${currentCampaignId}`}
        addNewRowButtonText={t("common.add")}
        pageSizeOptions={[5, 10, 20, 50]}
        pagination={paginationData}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        onRowClick={handleRowClick}
      />

      <BeneficiaireDetailsModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        beneficiaire={selectedBeneficiaire}
        campaignId={currentCampaignId}
      />
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.beneficiaries_list"),
})(ListeBeneficiaires);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

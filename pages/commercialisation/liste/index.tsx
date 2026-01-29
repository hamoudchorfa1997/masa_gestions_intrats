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
import { useDeleteBeneficiaire } from "@/lib/api/hooks/useBeneficiaire";
import { Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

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
  const deleteBeneficiaire = useDeleteBeneficiaire();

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
        setCurrentCampaignId(openCampaign._id);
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
    router.push(`/commercialisation/liste/edit/${beneficiaire._id}?campaignId=${currentCampaignId}`);
  };

  const handleDelete = async (e: React.MouseEvent, beneficiaire: any) => {
    e.stopPropagation();
    
    if (!confirm(`Êtes-vous sûr de vouloir retirer ${beneficiaire.beneficiaireId?.nameFr || 'ce bénéficiaire'} de cette campagne ?`)) {
      return;
    }

    try {
      // Delete the BeneficiaireCampaign record, not the Beneficiaire itself
      await toast.promise(
        deleteBeneficiaire.mutateAsync(beneficiaire._id), // This is BeneficiaireCampaign._id
        {
          loading: "Suppression en cours...",
          success: "Bénéficiaire retiré de la campagne",
          error: "Erreur lors de la suppression",
        }
      );
    } catch (error) {
      console.error("Error deleting beneficiaire from campaign:", error);
    }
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
      header: t("common.actions"),
      cell: ({ row }: any) => (
        <div className="flex gap-2">
          <button
            onClick={(e) => handleEdit(e, row.original)}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title={t("common.edit")}
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => handleDelete(e, row.original)}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title={t("common.delete")}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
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

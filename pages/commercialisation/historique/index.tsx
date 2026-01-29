import { withAppLayout } from "@/components/layout/withAppLayout";
import { Table } from "@/components/tables";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import React, { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  useCampagnes,
  useCampagneBeneficiaires,
} from "@/lib/api/hooks/useCampagnes";
import { format } from "date-fns";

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

function Historique() {
  const { t } = useTranslation();
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>("");

  // Fetch all campaigns
  const { data: campaignsData, isLoading: campaignsLoading } = useCampagnes();

  // Fetch beneficiaries for selected campaign
  const { data: beneficiairesData, isLoading } =
    useCampagneBeneficiaires(selectedCampaignId);

  const campaigns = campaignsData?.data || [];
  const beneficiaires = beneficiairesData?.beneficiaires || [];
  const campaign = beneficiairesData?.campaign;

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
          <div className="space-y-1">
            {products.map((product: any, index: number) => (
              <div key={index} className="text-sm">
                <span className="font-medium">
                  {product.productId?.name || "-"}
                </span>
                <span className="text-gray-600 ml-2">
                  ({product.quantity} {product.productId?.unit || ""})
                </span>
              </div>
            ))}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="max-w-md">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t("campaign.select_campaign")}
          </label>
          <select
            value={selectedCampaignId}
            onChange={(e) => setSelectedCampaignId(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
            disabled={campaignsLoading}
          >
            <option value="">{t("campaign.select_placeholder")}</option>
            {campaigns.map((c: any) => (
              <option key={c._id} value={c._id}>
                {c.name} (
                {c.status === "OPEN"
                  ? t("campaign.open")
                  : t("campaign.closed")}
                ) - {format(new Date(c.startDateAt), "dd/MM/yyyy")} au{" "}
                {format(new Date(c.endDateAt), "dd/MM/yyyy")}
              </option>
            ))}
          </select>
          {campaignsLoading && (
            <p className="text-sm text-gray-500 mt-2">{t("common.loading")}</p>
          )}
        </div>
      </div>

      {selectedCampaignId && campaign && (
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                {campaign.name}
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                {format(new Date(campaign.startDateAt), "dd/MM/yyyy")} -{" "}
                {format(new Date(campaign.endDateAt), "dd/MM/yyyy")}
              </p>
            </div>
            <span
              className={`px-4 py-2 rounded-full text-sm font-medium ${
                campaign.status === "OPEN"
                  ? "bg-green-100 text-green-800"
                  : "bg-gray-100 text-gray-800"
              }`}
            >
              {campaign.status === "OPEN"
                ? t("campaign.open")
                : t("campaign.closed")}
            </span>
          </div>

          <Table
            columns={columns}
            data={beneficiaires}
            loading={isLoading}
            isSearchable={false}
          />
        </div>
      )}

      {selectedCampaignId && !campaign && !isLoading && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800">{t("campaign.not_found")}</p>
        </div>
      )}

      {!selectedCampaignId && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
          <p className="text-blue-800">
            {t("campaign.select_to_view_beneficiaries")}
          </p>
        </div>
      )}
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.history"),
})(Historique);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

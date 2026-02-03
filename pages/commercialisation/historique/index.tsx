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
import { useSales } from "@/lib/api/hooks/useSales";
import { format } from "date-fns";
import { Users, Receipt } from "lucide-react";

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
  const [activeTab, setActiveTab] = useState<"beneficiaires" | "payments">(
    "beneficiaires",
  );

  // Fetch all campaigns
  const { data: campaignsData, isLoading: campaignsLoading } = useCampagnes();

  // Fetch beneficiaries for selected campaign
  const { data: beneficiairesData, isLoading } =
    useCampagneBeneficiaires(selectedCampaignId);

  // Fetch sales/payments for selected campaign
  const { data: salesData, isLoading: salesLoading } =
    useSales(selectedCampaignId);

  const campaigns = campaignsData?.data || [];
  const beneficiaires = beneficiairesData?.beneficiaires || [];
  const campaign = beneficiairesData?.campaign;
  const sales = salesData?.data || [];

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

  const paymentColumns = [
    {
      header: "N° Facture",
      accessorKey: "invoiceNumber",
      cell: ({ row }: any) => row.original.invoiceNumber || "-",
    },
    {
      header: "Bénéficiaire",
      cell: ({ row }: any) => {
        const beneficiaire = row.original.autorisationAchatId?.beneficiaireId;
        return beneficiaire?.nameFr || "-";
      },
    },
    {
      header: "Produits",
      cell: ({ row }: any) => {
        const products = row.original.soldProducts || [];
        if (products.length === 0) return "-";
        
        // Handle both array and single object
        const productList = Array.isArray(products) ? products : [products];
        
        return (
          <div className="space-y-1">
            {productList.map((item: any, index: number) => {
              const product = item.productId;
              const quantity = item.quantity;
              const unit = product?.unit || "";
              return (
                <div key={index} className="text-sm">
                  {product?.name || "-"} ({quantity} {unit})
                </div>
              );
            })}
          </div>
        );
      },
    },
    {
      header: "Montant Total",
      accessorKey: "totalAmount",
      cell: ({ row }: any) => {
        return `${row.original.totalAmount?.toFixed(2)} MRU`;
      },
    },
    {
      header: "Mode de Paiement",
      cell: ({ row }: any) => {
        const payment = row.original.payments?.[0];
        if (!payment) return "-";
        const mode = payment.paymentMode;
        
        // Simplify to only CASH and OTHER
        if (mode === "CASH") {
          return <span className="text-green-700">💵 Espèces</span>;
        } else {
          return <span className="text-blue-700">💳 Autre</span>;
        }
      },
    },
    {
      header: "Preuve de Paiement",
      cell: ({ row }: any) => {
        const payment = row.original.payments?.[0];
        if (!payment) return "-";
        
        const mode = payment.paymentMode;
        const proofUrl = payment.paymentProof;
        
        // Show proof only for OTHER payment mode
        if (mode === "CASH") {
          return <span className="text-gray-500 text-xs">-</span>;
        }
        
        if (!proofUrl) {
          return <span className="text-red-600 text-xs">Aucune preuve</span>;
        }
        
        return (
          <a
            href={proofUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1 bg-blue-50 text-blue-600 rounded text-xs font-medium hover:bg-blue-100 transition-colors"
          >
            📄 Voir le document
          </a>
        );
      },
    },
    {
      header: "Date de Vente",
      accessorKey: "soldAt",
      cell: ({ row }: any) => {
        return row.original.soldAt
          ? format(new Date(row.original.soldAt), "dd/MM/yyyy HH:mm")
          : "-";
      },
    },
    {
      header: "Statut",
      accessorKey: "status",
      cell: ({ row }: any) => {
        const status = row.original.status;
        const statusColors: any = {
          PAID: "bg-green-100 text-green-800",
          PENDING: "bg-yellow-100 text-yellow-800",
          CANCELLED: "bg-red-100 text-red-800",
        };
        const statusLabels: any = {
          PAID: "✓ Payé",
          PENDING: "⏳ En attente",
          CANCELLED: "✗ Annulé",
        };
        return (
          <span
            className={`px-2 py-1 rounded text-xs font-medium ${statusColors[status]}`}
          >
            {statusLabels[status] || status}
          </span>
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

          {/* Tabs */}
          <div className="flex border-b border-gray-200 mb-6">
            <button
              onClick={() => setActiveTab("beneficiaires")}
              className={`flex items-center gap-2 px-6 py-3 font-medium transition-colors border-b-2 ${
                activeTab === "beneficiaires"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-600 hover:text-gray-800"
              }`}
            >
              <Users className="w-5 h-5" />
              Bénéficiaires ({beneficiaires.length})
            </button>
            <button
              onClick={() => setActiveTab("payments")}
              className={`flex items-center gap-2 px-6 py-3 font-medium transition-colors border-b-2 ${
                activeTab === "payments"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-600 hover:text-gray-800"
              }`}
            >
              <Receipt className="w-5 h-5" />
              Paiements ({sales.length})
            </button>
          </div>

          {/* Tab Content */}
          {activeTab === "beneficiaires" && (
            <Table
              columns={columns}
              data={beneficiaires}
              loading={isLoading}
              isSearchable={false}
            />
          )}

          {activeTab === "payments" && (
            <Table
              columns={paymentColumns}
              data={sales}
              loading={salesLoading}
              isSearchable={false}
            />
          )}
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

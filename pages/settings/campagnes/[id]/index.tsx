import Loader from "@/components/layout/Loader";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { useCampagne } from "@/lib/api/hooks/useCampagnes";

import { format } from "date-fns";
import { ArrowLeft, Edit } from "lucide-react";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";

function ViewCampaign() {
  const router = useRouter();
  const { t } = useTranslation();
  const { id } = router.query;

  const { data: campaign, isLoading } = useCampagne(id as string);

  if (isLoading) {
    return <Loader />;
  }

  if (!campaign) {
    return <div className="p-8 text-center">{t("common.not_found")}</div>;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "OPEN":
        return "bg-green-100 text-green-800";
      case "CLOSED":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusLabel = (status: string) =>
    t(`campaign.status.${status.toLowerCase()}`, status);

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <button
            onClick={() => router.back()}
            className="p-1 hover:bg-gray-100 rounded-full"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          {t("actions.details")}
        </h1>

        <button
          onClick={() => router.push(`/campaigns/${id}/edit`)}
          className="flex items-center gap-2 px-4 py-2 rounded-md bg-[#335D03] text-white hover:bg-[#4a7d05]"
        >
          <Edit className="w-4 h-4" />
          {t("actions.edit")}
        </button>
      </div>

      {/* Infos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-gray-500">
            {t("campaign.name")}
          </h3>
          <p className="text-lg font-medium">{campaign.name}</p>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-gray-500">
            {t("campaign.status")}
          </h3>
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
              campaign.status,
            )}`}
          >
            {getStatusLabel(campaign.status)}
          </span>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-gray-500">
            {t("campaign.start_date")}
          </h3>
          <p className="text-lg font-medium">
            {format(new Date(campaign.startDateAt), "dd/MM/yyyy")}
          </p>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-gray-500">
            {t("campaign.end_date")}
          </h3>
          <p className="text-lg font-medium">
            {format(new Date(campaign.endDateAt), "dd/MM/yyyy")}
          </p>
        </div>
      </div>

      {/* Products / Settings */}
      <div className="mt-6">
        <h2 className="text-xl font-bold mb-4">{t("campaign.products")}</h2>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-[#f2f7f2]">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#013E01]">
                  {t("campaign.product")}
                </th>
                <th className="px-6 py-3 text-center text-xs font-bold text-[#013E01]">
                  {t("campaign.unit_price")}
                </th>
                <th className="px-6 py-3 text-center text-xs font-bold text-[#013E01]">
                  {t("campaign.subsidy_rate")}
                </th>
                <th className="px-6 py-3 text-center text-xs font-bold text-[#013E01]">
                  {t("campaign.dose_per_ha")}
                </th>
              </tr>
            </thead>

            <tbody className="bg-white divide-y divide-gray-200">
              {campaign.settings.length > 0 ? (
                campaign.settings.map((item: any, index: number) => (
                  <tr key={index}>
                    <td className="px-6 py-4">
                      {item.productId?.name ?? "N/A"}
                    </td>
                    <td className="px-6 py-4 text-center">{item.unitPrice}</td>
                    <td className="px-6 py-4 text-center">
                      {item.subsidyRate} %
                    </td>
                    <td className="px-6 py-4 text-center">{item.dosePerHa}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-4 text-center text-gray-500"
                  >
                    {t("common.no_data")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.campaigns"),
})(ViewCampaign);

export async function getServerSideProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common", "campaign"])),
    },
  };
}

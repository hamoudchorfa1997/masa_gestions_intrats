import { withAppLayout } from "@/components/layout/withAppLayout";
import {
  useReception,
  type IReceptionDetail,
} from "@/lib/api/hooks/useReception";

import { format } from "date-fns";
import { ArrowLeft, Edit } from "lucide-react";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";
import { CreatedLots } from "@/components/lots";
import Loader from "@/components/layout/Loader";

function ViewReception() {
  const router = useRouter();
  const { t } = useTranslation();
  const { id } = router.query;

  const { data: reception, isLoading } = useReception(id as string) as {
    data: IReceptionDetail | undefined;
    isLoading: boolean;
  };

  if (isLoading) {
    return <Loader />;
  }

  if (!reception) {
    return <div className="p-8 text-center">{t("common.not_found")}</div>;
  }

  const getQualityStatusColor = (status: string) => {
    switch (status) {
      case "good":
        return "bg-green-100 text-green-800";
      case "damaged":
        return "bg-red-100 text-red-800";
      case "partial":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getQualityStatusLabel = (status: string) =>
    t(`reception.quality_status.${status.toLowerCase()}`, status);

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
      </div>

      {/* Infos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-gray-500">
            {t("common.reception.receivedAt")}
          </h3>
          <p className="text-lg font-medium">
            {format(new Date(reception.receivedAt), "dd/MM/yyyy")}
          </p>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-gray-500">
            {t("common.campaign.agricole")}
          </h3>
          <p className="text-lg font-medium">
            {reception.campaign?.name ?? "N/A"}
          </p>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-gray-500">
            {t("common.letterCredit.bank")}
          </h3>
          <p className="text-lg font-medium">
            {reception.letterOfCredit?.bankName ?? "N/A"}
          </p>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-gray-500">
            {t("letterCredit.openedAt")}
          </h3>
          <p className="text-lg font-medium">
            {reception.letterOfCredit?.openedAt
              ? format(
                  new Date(reception.letterOfCredit.openedAt),
                  "dd/MM/yyyy",
                )
              : "N/A"}
          </p>
        </div>
      </div>

      {/* Received Products */}
      <div className="mt-6">
        <h2 className="text-xl font-bold mb-4">
          {t("common.reception.receivedproducts")}
        </h2>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-[#f2f7f2]">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#013E01]">
                  {t("common.receptions.products")}
                </th>
                <th className="px-6 py-3 text-center text-xs font-bold text-[#013E01]">
                  {t("approvisionnement.unit")}
                </th>
                <th className="px-6 py-3 text-center text-xs font-bold text-[#013E01]">
                  {t("approvisionnement.quantity")}
                </th>
                <th className="px-6 py-3 text-center text-xs font-bold text-[#013E01]">
                  {t("common.reception.qualitystatus")}
                </th>
              </tr>
            </thead>

            <tbody className="bg-white divide-y divide-gray-200">
              {reception.receivedProducts.length > 0 ? (
                reception.receivedProducts.map((item: any, index: number) => (
                  <tr key={index}>
                    <td className="px-6 py-4">{item.product?.name ?? "N/A"}</td>
                    <td className="px-6 py-4 text-center">
                      {item.product?.unit ?? "N/A"}
                    </td>
                    <td className="px-6 py-4 text-center">{item.quantity}</td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${getQualityStatusColor(
                          item.qualityStatus,
                        )}`}
                      >
                        {getQualityStatusLabel(item.qualityStatus)}
                      </span>
                    </td>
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

      {/* Created Lots Section */}
      {reception.createdLots && reception.createdLots.length > 0 && (
        <div className="mt-8 border-t pt-8">
          <h2 className="text-xl font-bold mb-4">
            {t("Lots créés")} (Traçabilité)
          </h2>
          <CreatedLots
            lots={reception.createdLots as any}
            products={reception.receivedProducts.map((p: any) => p.product)}
          />
        </div>
      )}
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.receptions"),
})(ViewReception);

export async function getServerSideProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr")),
    },
  };
}

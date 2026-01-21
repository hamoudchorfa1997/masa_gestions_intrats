import { withAppLayout } from "@/components/layout/withAppLayout";
import { useBesoin } from "@/lib/api/hooks/useBesoins";
import { format } from "date-fns";
import { ArrowLeft, Edit } from "lucide-react";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";
import { FilePreview } from "@/components/common/FilePreview";
import { BESOIN_STATUS } from "@/constants/status";

function ViewBesoin() {
  const router = useRouter();
  const { t } = useTranslation();
  const { id } = router.query;
  const { data: besoin, isLoading } = useBesoin(id as string);
  const isEditDisabled =
    typeof besoin?.status === "string" &&
    BESOIN_STATUS.CAAM_SENT.includes(besoin.status);

  console.log("Besoin data:", besoin);
  if (isLoading) {
    return <div className="p-8 text-center">{t("common.loading")}</div>;
  }

  if (!besoin) {
    return <div className="p-8 text-center">{t("common.not_found")}</div>;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "APPROVED":
      case "CAAM_APPROVED":
        return "bg-green-100 text-green-800";
      case "SENT":
      case "CAAM_SENT":
        return "bg-blue-100 text-blue-800";
      case "DRAFT":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusLabel = (status: string) => {
    return t(`approvisionnement.${status.toLowerCase()}`) || status;
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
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
          disabled={isEditDisabled}
          onClick={() => {
            if (isEditDisabled) return;
            router.push(`/approvisionnement/besoins/${id}/edit`);
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors
    ${
      isEditDisabled
        ? "bg-gray-200 text-gray-400 cursor-not-allowed"
        : "bg-[#335D03] text-white hover:bg-[#4a7d05]"
    }
  `}
          title={
            isEditDisabled ? t("besoins.edit_disabled_sent") : t("actions.edit")
          }
        >
          <Edit className="w-4 h-4" />
          {t("actions.edit")}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-gray-500 mb-1">
            {t("approvisionnement.campaign")}
          </h3>
          <p className="text-lg font-medium">
            {typeof besoin.campaignId === "object" &&
            (besoin.campaignId as any)?.name
              ? (besoin.campaignId as any).name
              : "N/A"}
          </p>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-gray-500 mb-1">
            {t("approvisionnement.date_limit")}
          </h3>
          <p className="text-lg font-medium">
            {besoin.deliveryDeadlineAt
              ? format(new Date(besoin.deliveryDeadlineAt), "dd/MM/yyyy")
              : "-"}
          </p>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-gray-500 mb-1">
            {t("approvisionnement.status")}
          </h3>
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
              besoin.status
            )}`}
          >
            {getStatusLabel(besoin.status)}
          </span>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-gray-500 mb-1">
            {t("besoins.created_at")}
          </h3>
          <p className="text-lg font-medium">
            {besoin.createdAt
              ? format(new Date(besoin.createdAt), "dd/MM/yyyy HH:mm")
              : "-"}
          </p>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg md:col-span-2">
          <h3 className="text-sm font-medium text-gray-500 mb-2">
            {t("approvisionnement.justification")}
          </h3>
          <FilePreview
            fileUrl={besoin.justification}
            fileName={`Justification_${besoin._id}`}
            showDownload={true}
          />
        </div>
      </div>

      {/* Products Section */}
      <div className="mt-6">
        <h2 className="text-xl font-bold mb-4">
          {t("approvisionnement.products")}
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-[#f2f7f2]">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-[#013E01] uppercase tracking-wider">
                  {t("approvisionnement.product")}
                </th>
                <th className="px-6 py-3 text-center text-xs font-bold text-[#013E01] uppercase tracking-wider">
                  {t("approvisionnement.quantity")}
                </th>
                <th className="px-6 py-3 text-center text-xs font-bold text-[#013E01] uppercase tracking-wider">
                  {t("approvisionnement.unit")}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {besoin.products && besoin.products.length > 0 ? (
                besoin.products.map((product: any, index: number) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {typeof product.productId === "object" &&
                      (product.productId as any)?.name
                        ? (product.productId as any).name
                        : "N/A"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      {product.quantity}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      {typeof product.productId === "object" &&
                      (product.productId as any)?.unit
                        ? (product.productId as any).unit
                        : "-"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={3}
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
  headerTitle: (t) => t("navigation.besoins"),
})(ViewBesoin);

export async function getServerSideProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

import { withAppLayout } from "@/components/layout/withAppLayout";
import { useLettreCredit } from "@/lib/api/hooks/useLettreCredit";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import { format } from "date-fns";
import {
  ArrowLeft,
  Calendar,
  Building2,
  CheckCircle,
  FileText,
  Package,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FilePreview } from "@/components/common/FilePreview";
import { useTranslation } from "next-i18next";

function LettreCreditDetails() {
  const router = useRouter();
  const { id } = router.query;
  const { t } = useTranslation("common");

  const { data: lettreCredit, isLoading } = useLettreCredit(id as string);
  console.log("Lettre de crédit data:", lettreCredit);
  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p>{t("common.loading")}</p>
      </div>
    );
  }

  if (!lettreCredit) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p>{t("lettreCredit.notFound")}</p>
      </div>
    );
  }

  const consultation =
    lettreCredit.consultationId &&
    typeof lettreCredit.consultationId === "object"
      ? (lettreCredit.consultationId as any)
      : null;

  const besoin =
    consultation?.besoinsId && typeof consultation.besoinsId === "object"
      ? (consultation.besoinsId as any)
      : null;

  const campaign =
    besoin?.campaignId && typeof besoin.campaignId === "object"
      ? (besoin.campaignId as any)
      : null;

  const getValidationBadge = (isValidated: boolean) => {
    return (
      <span
        className={`px-3 py-1 rounded-full text-sm font-medium ${
          isValidated
            ? "bg-green-100 text-green-800"
            : "bg-yellow-100 text-yellow-800"
        }`}
      >
        {isValidated
          ? t("lettreCredit.validatedByCdd")
          : t("lettreCredit.pendingValidation")}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => router.push("/approvisionnement/lettre-credit")}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          {t("common.back")}
        </Button>
        <div className="flex items-center gap-3">
          {getValidationBadge(lettreCredit.isValidatedByCdd)}
          <Button
            onClick={() =>
              router.push(
                `/approvisionnement/lettre-credit/${lettreCredit._id}/edit`,
              )
            }
            className="bg-[#2E7D32] hover:bg-[#1B5E20]"
          >
            {t("common.edit")}
          </Button>
        </div>
      </div>

      {/* Main Info Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] px-6 py-4">
          <h1 className="text-xl font-semibold text-white">
            {t("lettreCredit.details")}
          </h1>
        </div>

        <div className="p-6 space-y-6">
          {/* Campaign Information */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#2E7D32]" />
              {t("lettreCredit.campaignInfo")}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">
                  {t("lettreCredit.campaign")}
                </p>
                <p className="font-semibold text-gray-900">
                  {campaign?.name || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">
                  {t("lettreCredit.deliveryDate")}
                </p>
                <p className="font-semibold text-gray-900">
                  {besoin?.deliveryDeadlineAt
                    ? format(new Date(besoin.deliveryDeadlineAt), "dd/MM/yyyy")
                    : "N/A"}
                </p>
              </div>
            </div>
          </div>

          {/* Bank and Dates */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#2E7D32]" />
              {t("lettreCredit.bankInfo")}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-blue-50 p-4 rounded-lg">
              <div>
                <p className="text-sm text-blue-900 font-medium">
                  {t("lettreCredit.bankName")}
                </p>
                <p className="text-lg font-semibold text-blue-900">
                  {lettreCredit.bankName || "N/A"}
                </p>
              </div>
            </div>
          </div>

          {/* Dates */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#2E7D32]" />
              {t("lettreCredit.importantDates")}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  <p className="text-sm font-medium text-blue-900">
                    {t("lettreCredit.openedAt")}
                  </p>
                </div>
                <p className="text-lg font-semibold text-blue-900">
                  {lettreCredit.openedAt
                    ? format(new Date(lettreCredit.openedAt), "dd/MM/yyyy")
                    : "N/A"}
                </p>
              </div>

              <div className="bg-green-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <p className="text-sm font-medium text-green-900">
                    {t("lettreCredit.confirmedAt")}
                  </p>
                </div>
                <p className="text-lg font-semibold text-green-900">
                  {lettreCredit.confirmedAt
                    ? format(new Date(lettreCredit.confirmedAt), "dd/MM/yyyy")
                    : "N/A"}
                </p>
              </div>

              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4 text-purple-600" />
                  <p className="text-sm font-medium text-purple-900">
                    {t("lettreCredit.validatedAt")}
                  </p>
                </div>
                <p className="text-lg font-semibold text-purple-900">
                  {lettreCredit.validatedAt
                    ? format(new Date(lettreCredit.validatedAt), "dd/MM/yyyy")
                    : "N/A"}
                </p>
              </div>
            </div>
          </div>

          {/* Charged Quantities Table */}
          {lettreCredit.chargedQuantity &&
            Array.isArray(lettreCredit.chargedQuantity) &&
            lettreCredit.chargedQuantity.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Package className="w-5 h-5 text-[#2E7D32]" />
                  {t("lettreCredit.chargedQuantity")}
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-[#2E7D32] text-white">
                        <th className="text-left px-4 py-3 text-sm font-medium">
                          {t("lettreCredit.product")}
                        </th>
                        <th className="text-left px-4 py-3 text-sm font-medium">
                          {t("lettreCredit.quantity")}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {lettreCredit.chargedQuantity.map(
                        (item: any, index: number) => (
                          <tr
                            key={index}
                            className={
                              index % 2 === 0 ? "bg-white" : "bg-gray-50"
                            }
                          >
                            <td className="px-4 py-3 text-sm text-gray-700 border-b border-gray-200">
                              {item.productId?.nameFr ||
                                item.productId?.name ||
                                "N/A"}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-700 border-b border-gray-200">
                              {item.quantity?.toLocaleString() || 0}{" "}
                              {item.productId?.unit || ""}
                            </td>
                          </tr>
                        ),
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          {/* Documents */}
          {lettreCredit.documents && lettreCredit.documents.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                {t("lettreCredit.documents")}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {lettreCredit.documents.map((doc: string, index: number) => (
                  <FilePreview
                    key={index}
                    fileUrl={doc}
                    fileName={`Document ${index + 1}`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("lettreCredit.details"),
})(LettreCreditDetails);

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

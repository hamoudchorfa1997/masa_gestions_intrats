import { withAppLayout } from "@/components/layout/withAppLayout";
import { AlertCircle, CheckCircle, Clock } from "lucide-react";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "react-i18next";

function RecouvrementPage() {
  const { t } = useTranslation();
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Recouvrement Dashboard</h1>
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {t("recouvrement.summary")}
        </h3>
        {/* <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="text-center p-4 border border-gray-200 rounded-lg">
            <CheckCircle className="w-6 h-6 text-gray-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{summary.total}</p>
            <p className="text-xs text-gray-600 mt-1">
              {t("recouvrement.total_reconciliations")}
            </p>
          </div>

          <div className="text-center p-4 border border-gray-200 rounded-lg">
            <CheckCircle className="w-6 h-6 text-gray-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {summary.matched}
            </p>
            <p className="text-xs text-gray-600 mt-1">
              {t("recouvrement.status.MATCHED")}
            </p>
          </div>

          <div className="text-center p-4 border border-gray-200 rounded-lg">
            <AlertCircle className="w-6 h-6 text-gray-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {summary.underpaid}
            </p>
            <p className="text-xs text-gray-600 mt-1">
              {t("recouvrement.status.UNDERPAID")}
            </p>
          </div>

          <div className="text-center p-4 border border-gray-200 rounded-lg">
            <AlertCircle className="w-6 h-6 text-gray-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {summary.overpaid}
            </p>
            <p className="text-xs text-gray-600 mt-1">
              {t("recouvrement.status.OVERPAID")}
            </p>
          </div>

          <div className="text-center p-4 border border-gray-200 rounded-lg">
            <Clock className="w-6 h-6 text-gray-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {summary.partiallyPaid}
            </p>
            <p className="text-xs text-gray-600 mt-1">
              {t("recouvrement.status.PARTIALLY_PAID")}
            </p>
          </div>

          <div className="text-center p-4 border border-gray-200 rounded-lg">
            <Clock className="w-6 h-6 text-gray-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{summary.unpaid}</p>
            <p className="text-xs text-gray-600 mt-1">
              {t("recouvrement.status.UNPAID")}
            </p>
          </div>

          <div className="text-center p-4 border border-gray-200 rounded-lg">
            <AlertCircle className="w-6 h-6 text-gray-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {summary.unmatchedTransactions}
            </p>
            <p className="text-xs text-gray-600 mt-1">
              {t("recouvrement.status.UNMATCHED_BANK_TRANSACTION")}
            </p>
          </div>
        </div> */}
      </div>
    </div>
  );
}
// Configuration du Layout
export default withAppLayout({
  headerTitle: (t) => t("navigation.recouvrement") || "Recouvrement",
})(RecouvrementPage);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

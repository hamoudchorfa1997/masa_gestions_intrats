import { withAppLayout } from "@/components/layout/withAppLayout";
import { useApprovisionnement } from "@/lib/api/hooks/useApprovisionnements";
import { format } from "date-fns";
import { ArrowLeft, Edit } from "lucide-react";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import React from "react";
import { useTranslation } from "react-i18next";

function ViewApprovisionnement() {
  const router = useRouter();
  const { t } = useTranslation();
  const { id } = router.query;
  const { data: approvisionnement, isLoading } = useApprovisionnement(
    id as string
  );

  if (isLoading) {
    return <div className="p-8 text-center">{t("common.loading")}</div>;
  }

  if (!approvisionnement) {
    return <div className="p-8 text-center">{t("common.not_found")}</div>;
  }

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
          {t("actions.view")}
        </h1>
        <button
          onClick={() => router.push(`/approvisionnement/${id}/edit`)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          <Edit className="w-4 h-4" />
          Modifier
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-gray-500 mb-1">Numéro</h3>
          <p className="text-lg font-medium">{approvisionnement.numero}</p>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-gray-500 mb-1">
            Campagne Agricole
          </h3>
          <p className="text-lg font-medium">
            {approvisionnement.campagneAgricole}
          </p>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-gray-500 mb-1">
            Date de Livraison
          </h3>
          <p className="text-lg font-medium">
            {format(new Date(approvisionnement.dateLivraison), "dd/MM/yyyy")}
          </p>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-gray-500 mb-1">Statut</h3>
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${
              approvisionnement.status === "Livré"
                ? "bg-green-100 text-green-800"
                : approvisionnement.status === "Annulé"
                ? "bg-red-100 text-red-800"
                : "bg-yellow-100 text-yellow-800"
            }`}
          >
            {approvisionnement.status}
          </span>
        </div>
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.approvisionnement"),
})(ViewApprovisionnement);

export async function getServerSideProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

import { withAppLayout } from "@/components/layout/withAppLayout";
import { useFournisseur } from "@/lib/api/hooks/useFournisseurs";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import React from "react";
import { format } from "date-fns";
import { Edit, ArrowLeft } from "lucide-react";

function ViewFournisseur() {
  const router = useRouter();
  const { id } = router.query;

  const { data: fournisseur, isLoading } = useFournisseur(id as string);

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p>Chargement...</p>
      </div>
    );
  }

  if (!fournisseur) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p>Fournisseur non trouvé</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Détails du Fournisseur</h1>
        <div className="flex gap-3">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">
            <ArrowLeft className="w-4 h-4" />
            Retour
          </button>
          <button
            onClick={() =>
              router.push(`/approvisionnement/fournisseurs/${id}/edit`)
            }
            className="flex items-center gap-2 px-4 py-2 text-white bg-green-600 rounded-md hover:bg-green-700">
            <Edit className="w-4 h-4" />
            Modifier
          </button>
        </div>
      </div>

      <div className="max-w-3xl space-y-6">
        {/* Basic Information */}
        <div className="border-b pb-4">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">
            Informations de base
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                Nom
              </label>
              <p className="text-gray-900 font-medium">{fournisseur.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                Pays
              </label>
              <p className="text-gray-900">{fournisseur.country}</p>
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="border-b pb-4">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Adresse</h2>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">
              Adresse complète
            </label>
            <p className="text-gray-900">{fournisseur.address}</p>
          </div>
        </div>

        {/* Metadata */}
        <div className="border-b pb-4">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">
            Informations système
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(fournisseur as any).createdAt && (
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">
                  Date de création
                </label>
                <p className="text-gray-900">
                  {format(
                    new Date((fournisseur as any).createdAt),
                    "dd/MM/yyyy HH:mm",
                  )}
                </p>
              </div>
            )}
            {(fournisseur as any).updatedAt && (
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">
                  Dernière modification
                </label>
                <p className="text-gray-900">
                  {format(
                    new Date((fournisseur as any).updatedAt),
                    "dd/MM/yyyy HH:mm",
                  )}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ID */}
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-1">
            ID
          </label>
          <p className="text-gray-600 text-sm font-mono">
            {(fournisseur._id as any)?.toString()}
          </p>
        </div>
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: () => "Détails du Fournisseur",
})(ViewFournisseur);

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

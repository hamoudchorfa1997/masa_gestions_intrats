import { withAppLayout } from "@/components/layout/withAppLayout";
import { useBeneficiaire } from "@/lib/api/hooks/useBeneficiaires";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import React from "react";
import { format } from "date-fns";
import { Edit, ArrowLeft, User } from "lucide-react";

function ViewBeneficiaire() {
  const router = useRouter();
  const { id } = router.query;

  const { data: beneficiaire, isLoading } = useBeneficiaire(id as string);

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p>Chargement...</p>
      </div>
    );
  }

  if (!beneficiaire) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p>Bénéficiaire non trouvé</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Détails du Bénéficiaire</h1>
        <div className="flex gap-3">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour
          </button>
          <button
            onClick={() =>
              router.push(`/approvisionnement/beneficiaires/${id}/edit`)
            }
            className="flex items-center gap-2 px-4 py-2 text-white bg-green-600 rounded-md hover:bg-green-700"
          >
            <Edit className="w-4 h-4" />
            Modifier
          </button>
        </div>
      </div>

      <div className="max-w-4xl space-y-6">
        {/* Image and NNI Card */}
        <div className="border-b pb-6">
          <div className="flex items-start gap-6">
            {beneficiaire.image ? (
              <img
                src={beneficiaire.image}
                alt={beneficiaire.nameFr}
                className="w-32 h-32 object-cover rounded-lg border-2 border-gray-200"
              />
            ) : (
              <div className="w-32 h-32 bg-gray-100 rounded-lg border-2 border-gray-200 flex items-center justify-center">
                <User className="w-16 h-16 text-gray-400" />
              </div>
            )}
            <div className="flex-1">
              <div className="bg-green-50 p-4 rounded-lg">
                <label className="block text-sm font-medium text-gray-500 mb-1">
                  NNI
                </label>
                <p className="text-2xl font-bold text-gray-900">
                  {beneficiaire.nni}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Personal Information */}
        <div className="border-b pb-4">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">
            Informations personnelles
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                Nom (Français)
              </label>
              <p className="text-gray-900 font-medium">{beneficiaire.nameFr}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                Nom (Arabe)
              </label>
              <p className="text-gray-900 font-medium" dir="rtl">
                {beneficiaire.nameAr}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                Nom du père (Français)
              </label>
              <p className="text-gray-900">{beneficiaire.fatherNameFr}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                Nom du père (Arabe)
              </label>
              <p className="text-gray-900" dir="rtl">
                {beneficiaire.fatherNameAr}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                Genre
              </label>
              <p className="text-gray-900">
                {beneficiaire.gender === "M" ? "Masculin" : "Féminin"}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                Date de naissance
              </label>
              <p className="text-gray-900">
                {beneficiaire.dateOfBirth
                  ? format(new Date(beneficiaire.dateOfBirth), "dd/MM/yyyy")
                  : "-"}
              </p>
            </div>
          </div>
        </div>

        {/* Birth Place */}
        <div className="border-b pb-4">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">
            Lieu de naissance
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                Lieu (Français)
              </label>
              <p className="text-gray-900">{beneficiaire.placeOfBirthFr}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                Lieu (Arabe)
              </label>
              <p className="text-gray-900" dir="rtl">
                {beneficiaire.placeOfBirthAr}
              </p>
            </div>
          </div>
        </div>

        {/* Nationalities */}
        {(beneficiaire.nationalitiesFr?.length > 0 ||
          beneficiaire.nationalitiesAr?.length > 0) && (
          <div className="border-b pb-4">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">
              Nationalités
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {beneficiaire.nationalitiesFr?.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">
                    Nationalités (Français)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {beneficiaire.nationalitiesFr.map((nat, index) => (
                      <span
                        key={index}
                        className="bg-gray-100 px-3 py-1 rounded-full text-sm"
                      >
                        {nat}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {beneficiaire.nationalitiesAr?.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">
                    Nationalités (Arabe)
                  </label>
                  <div className="flex flex-wrap gap-2" dir="rtl">
                    {beneficiaire.nationalitiesAr.map((nat, index) => (
                      <span
                        key={index}
                        className="bg-gray-100 px-3 py-1 rounded-full text-sm"
                      >
                        {nat}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Contact Information */}
        {beneficiaire.phoneNumber && (
          <div className="border-b pb-4">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">
              Contact
            </h2>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                Numéro de téléphone
              </label>
              <p className="text-gray-900">{beneficiaire.phoneNumber}</p>
            </div>
          </div>
        )}

        {/* Additional Information */}
        {(beneficiaire.personType || beneficiaire.authUUID) && (
          <div className="border-b pb-4">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">
              Informations supplémentaires
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {beneficiaire.personType && (
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">
                    Type de personne
                  </label>
                  <p className="text-gray-900">{beneficiaire.personType}</p>
                </div>
              )}
              {beneficiaire.authUUID && (
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">
                    Auth UUID
                  </label>
                  <p className="text-gray-600 text-sm font-mono break-all">
                    {beneficiaire.authUUID}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Metadata */}
        <div className="border-b pb-4">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">
            Informations système
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {beneficiaire.createdAt && (
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">
                  Date de création
                </label>
                <p className="text-gray-900">
                  {format(new Date(beneficiaire.createdAt), "dd/MM/yyyy HH:mm")}
                </p>
              </div>
            )}
            {beneficiaire.updatedAt && (
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">
                  Dernière modification
                </label>
                <p className="text-gray-900">
                  {format(new Date(beneficiaire.updatedAt), "dd/MM/yyyy HH:mm")}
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
          <p className="text-gray-600 text-sm font-mono">{beneficiaire._id}</p>
        </div>
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: () => "Détails du Bénéficiaire",
})(ViewBeneficiaire);

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

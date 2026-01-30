import { withAppLayout } from "@/components/layout/withAppLayout";
import { useFournisseur } from "@/lib/api/hooks/useFournisseurs";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import React from "react";
import { format } from "date-fns";
import { Edit, ArrowLeft } from "lucide-react";
import { useUtilisateur } from "@/lib/api/hooks/useUtilisateurs";
import { useTranslation } from "next-i18next";

function Profile() {
  const router = useRouter();
  const { id } = router.query;
  const { t: tCommon } = useTranslation("common");
  const { data: utilisateur, isLoading } = useUtilisateur(id as string);
  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p>{tCommon("loading")}</p>
      </div>
    );
  }

  if (!utilisateur) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p>{tCommon("profileNotFound")}</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <div className="max-w-3xl space-y-6">
        <div className="border-b pb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                {tCommon("fullName")}
              </label>
              <p className="text-gray-900 font-medium">
                {utilisateur.fullName}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                {tCommon("userName")}
              </label>
              <p className="text-gray-900">{utilisateur.userName}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-3xl space-y-6">
        <div className="border-b pb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                {tCommon("phoneNumber")}
              </label>
              <p className="text-gray-900 font-medium">
                {utilisateur.phoneNumber}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                {tCommon("email")}
              </label>
              <p className="text-gray-900">{utilisateur.email}</p>
            </div>
          </div>
        </div>

        <div className="max-w-3xl space-y-6">
          <div className="border-b pb-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">
                  {tCommon("role")}
                </label>
                <p className="text-gray-900 font-medium">
                  {utilisateur.roleId.name}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">
                  {tCommon("institution")}
                </label>
                <p className="text-gray-900">
                  {utilisateur.institutionId.name}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("auth.profile"),
})(Profile);

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common", "auth"])),
    },
  };
}

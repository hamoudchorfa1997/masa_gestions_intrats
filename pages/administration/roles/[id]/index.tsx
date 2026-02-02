import React from "react";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import { useRole } from "@/lib/api/hooks/useRoles";
import { useTranslation } from "next-i18next";
import Link from "next/link";
import { Edit, ArrowLeft } from "lucide-react";
import { Restricted } from "@/components/restricted/Restricted";
import { PERMISSIONS } from "@/constants/permissions";

function ViewRole() {
  const router = useRouter();
  const { id } = router.query;
  const { t: tCommon } = useTranslation("common");
  const { data: role, isLoading } = useRole(id as string);

  if (isLoading) {
    return (
      <div className="p-8 max-w-[1200px] mx-auto">
        <p>{tCommon("loading")}</p>
      </div>
    );
  }

  if (!role) {
    return (
      <div className="p-8 max-w-[1200px] mx-auto">
        <p>{tCommon("roleNotFound")}</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-[800px] mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">{tCommon("roleDetails")}</h1>
        <div className="flex gap-2">
          <Link
            href="/administration/roles"
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {tCommon("back")}
          </Link>
          <Restricted permission={PERMISSIONS.ROLE.UPDATE}>
            <Link
              href={`/administration/roles/${id}/edit`}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
            >
              <Edit className="w-4 h-4" />
              {tCommon("edit")}
            </Link>
          </Restricted>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6 space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            {tCommon("name")}
          </label>
          <p className="text-lg text-gray-900">{role.name}</p>
        </div>

        {role.titleAr && (
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {tCommon("titleAr")}
            </label>
            <p className="text-lg text-gray-900">{role.titleAr}</p>
          </div>
        )}

        {role.titleFr && (
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {tCommon("titleFr")}
            </label>
            <p className="text-lg text-gray-900">{role.titleFr}</p>
          </div>
        )}

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            {tCommon("createdAt")}
          </label>
          <p className="text-lg text-gray-900">
            {role.createdAt
              ? new Date(role.createdAt).toLocaleDateString("fr-FR", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "-"}
          </p>
        </div>
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("roleDetails"),
})(ViewRole);

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

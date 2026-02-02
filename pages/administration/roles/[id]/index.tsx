import React from "react";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import { useRole } from "@/lib/api/hooks/useRoles";
import { useTranslation } from "next-i18next";
import Link from "next/link";
import { Edit, ArrowLeft, Lock } from "lucide-react";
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
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">{tCommon("userDetails")}</h1>
        <div className="flex gap-3">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
          >
            <ArrowLeft className="w-4 h-4" />
            {tCommon("back")}
          </button>
          <Restricted permission={PERMISSIONS.ROLE.UPDATE}>
            <Link
              href={`/administration/roles/${id}/permissions`}
              className="flex items-center gap-2 px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700"
            >
              <Lock className="w-4 h-4" />
              {tCommon("permissions")}
            </Link>
          </Restricted>
          <Restricted permission={PERMISSIONS.ROLE.UPDATE}>
            <Link
              href={`/administration/roles/${id}/edit`}
              className="flex items-center gap-2 px-4 py-2 text-white bg-green-600 rounded-md hover:bg-green-700"
            >
              <Edit className="w-4 h-4" />
              {tCommon("edit")}
            </Link>
          </Restricted>
        </div>
      </div>

      <div className="max-w-3xl space-y-6">
        <div className="border-b pb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                {tCommon("Name")}
              </label>
              <p className="text-gray-900 font-medium">{role.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                {tCommon("titleFr")}
              </label>
              <p className="text-gray-900">{role.titleFr}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-3xl space-y-6">
        <div className="border-b pb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                {tCommon("titleAr")}
              </label>
              <p className="text-gray-900 font-medium">{role.titleAr}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                {tCommon("createdAt")}
              </label>
              <p className="text-gray-900">
                {" "}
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

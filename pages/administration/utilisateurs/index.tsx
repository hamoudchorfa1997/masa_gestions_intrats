import { withAppLayout } from "@/components/layout/withAppLayout";
import { Table } from "@/components/tables";
import { Eye, Edit, Key } from "lucide-react";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "next-i18next";
import React, { useMemo, useState } from "react";
import {
  useUtilisateurs,
  useRequestPasswordReset,
} from "@/lib/api/hooks/useUtilisateurs";
import { useRouter } from "next/router";
import { useDebounce } from "use-debounce";
import Link from "next/link";
import { Restricted } from "@/components/restricted/Restricted";
import { PERMISSIONS } from "@/constants/permissions";
import toast from "react-hot-toast";

function Utilisateurs() {
  const { t } = useTranslation("common");
  const router = useRouter();
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 500);
  const resetPasswordMutation = useRequestPasswordReset();

  // Reset page when search changes
  React.useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const { data: utilisateurs, isLoading } = useUtilisateurs({
    page,
    limit: pageSize,
    search: debouncedSearch,
  });

  const paginationData = useMemo(
    () => ({
      page: utilisateurs?.pagination.page || 1,
      pageSize: utilisateurs?.pagination.limit || 10,
      total: utilisateurs?.pagination.total || 0,
      totalPages: utilisateurs?.pagination.totalPages || 0,
    }),
    [utilisateurs],
  );

  const columns = [
    {
      header: t("fullName"),
      accessorKey: "fullName",
    },
    {
      header: t("userName"),
      accessorKey: "userName",
    },
    {
      header: t("email"),
      accessorKey: "email",
    },
    {
      header: t("Actions"),
      accessorKey: "actions",
      cell: ({ row }: any) => (
        <div className="flex items-center gap-2">
          <Restricted permission={PERMISSIONS.USER.READ}>
            <Link
              href={`/administration/utilisateurs/${row.original._id}`}
              className="bg-blue-50 hover:bg-blue-100 p-2 rounded-full text-blue-600 transition-colors"
              title="Voir"
            >
              <Eye className="w-4 h-4" />
            </Link>
          </Restricted>
          <Restricted permission={PERMISSIONS.USER.UPDATE}>
            <Link
              href={`/administration/utilisateurs/${row.original._id}/edit`}
              className="bg-green-50 hover:bg-green-100 p-2 rounded-full text-green-600 transition-colors"
              title="Modifier"
            >
              <Edit className="w-4 h-4" />
            </Link>
          </Restricted>
          <Restricted permission={PERMISSIONS.USER.RESET_PASSWORD}>
            <button
              onClick={async () => {
                try {
                  await resetPasswordMutation.mutateAsync(row.original._id);
                  toast.success(
                    t("passwordResetLinkSent") ||
                      "Password reset link has been sent to the user's email",
                  );
                } catch (error: any) {
                  toast.error(
                    error.response?.data?.message ||
                      t("passwordResetFailed") ||
                      "Failed to send reset link",
                  );
                }
              }}
              disabled={resetPasswordMutation.isPending}
              className="bg-orange-50 hover:bg-orange-100 disabled:opacity-50 disabled:cursor-not-allowed p-2 rounded-full text-orange-600 transition-colors"
              title="Réinitialiser le mot de passe"
            >
              <Key className="w-4 h-4" />
            </button>
          </Restricted>
        </div>
      ),
    },
  ];

  return (
    <Restricted permission={PERMISSIONS.USER.READ}>
      <div>
        <Table
          columns={columns}
          data={utilisateurs?.data || []}
          addNewRowButton={true}
          addNewRowButtonHref="/administration/utilisateurs/add"
          addNewRowButtonText={t("common.add")}
          isSearchable={true}
          pageSizeOptions={[5, 10, 20]}
          pagination={paginationData}
          onPageChange={(newPage) => setPage(newPage)}
          addNewRowButtonPermission={PERMISSIONS.USER.CREATE}
          onPageSizeChange={(newSize) => {
            setPageSize(newSize);
            setPage(1);
          }}
          onSearchChange={(searchTerm) => setSearch(searchTerm)}
          searchValue={search}
          useBackendSearch={true}
          loading={isLoading}
        />
      </div>
    </Restricted>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.utilisateurs"),
})(Utilisateurs);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

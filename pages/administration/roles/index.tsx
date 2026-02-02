import { withAppLayout } from "@/components/layout/withAppLayout";
import { Table } from "@/components/tables";
import { Eye, Edit, Trash2 } from "lucide-react";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "next-i18next";
import React, { useMemo, useState } from "react";
import { useRoles, useDeleteRole } from "@/lib/api/hooks/useRoles";
import { useRouter } from "next/router";
import { useDebounce } from "use-debounce";
import Link from "next/link";
import { Restricted } from "@/components/restricted/Restricted";
import { PERMISSIONS } from "@/constants/permissions";
import { useToast } from "@/hooks/use-toast";
import { IRole } from "@/models/Role";

function Roles() {
  const { t } = useTranslation("common");
  const router = useRouter();
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 500);
  const { toast } = useToast();
  const deleteMutation = useDeleteRole();

  // Reset page when search changes
  React.useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const { data: roles, isLoading } = useRoles({
    page,
    limit: pageSize,
    search: debouncedSearch,
  });

  const paginationData = useMemo(() => {
    if (Array.isArray(roles)) {
      return {
        page: 1,
        pageSize: roles.length,
        total: roles.length,
        totalPages: 1,
      };
    }
    return {
      page: roles?.pagination?.page || 1,
      pageSize: roles?.pagination?.limit || 10,
      total: roles?.pagination?.total || 0,
      totalPages: roles?.pagination?.totalPages || 0,
    };
  }, [roles]);

  const handleDelete = async (id: string) => {
    if (confirm(t("confirmDelete"))) {
      try {
        await deleteMutation.mutateAsync(id);
        toast({
          title: t("success"),
          description: t("roleDeletedSuccessfully"),
        });
      } catch (error: any) {
        toast({
          title: t("error"),
          description: error.message || t("errorDeletingRole"),
          variant: "destructive",
        });
      }
    }
  };

  const columns = [
    {
      header: t("name"),
      accessorKey: "name",
    },
    {
      header: t("titleAr"),
      accessorKey: "titleAr",
    },
    {
      header: t("titleFr"),
      accessorKey: "titleFr",
    },
    {
      header: t("createdAt"),
      accessorKey: "createdAt",
      cell: ({ row }: any) =>
        new Date(row.original.createdAt).toLocaleDateString(),
    },
    {
      header: t("Actions"),
      accessorKey: "actions",
      cell: ({ row }: any) => (
        <div className="flex items-center gap-2">
          <Restricted permission={PERMISSIONS.ROLE.READ}>
            <Link
              href={`/administration/roles/${row.original._id}`}
              className="bg-blue-50 hover:bg-blue-100 p-2 rounded-full text-blue-600 transition-colors"
              title={t("view")}
            >
              <Eye className="w-4 h-4" />
            </Link>
          </Restricted>
          <Restricted permission={PERMISSIONS.ROLE.UPDATE}>
            <Link
              href={`/administration/roles/${row.original._id}/edit`}
              className="bg-green-50 hover:bg-green-100 p-2 rounded-full text-green-600 transition-colors"
              title={t("edit")}
            >
              <Edit className="w-4 h-4" />
            </Link>
          </Restricted>
          <Restricted permission={PERMISSIONS.ROLE.DELETE}>
            <button
              onClick={() => handleDelete(row.original._id)}
              className="bg-red-50 hover:bg-red-100 p-2 rounded-full text-red-600 transition-colors"
              title={t("delete")}
              disabled={deleteMutation.isPending}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </Restricted>
        </div>
      ),
    },
  ];

  return (
    <Restricted permission={PERMISSIONS.ROLE.READ}>
      <div>
        <Table
          columns={columns}
          data={Array.isArray(roles) ? roles : (roles?.data as IRole[]) || []}
          addNewRowButton={true}
          addNewRowButtonHref="/administration/roles/add"
          addNewRowButtonText={t("common.add")}
          isSearchable={true}
          pageSizeOptions={[5, 10, 20]}
          pagination={paginationData}
          onPageChange={(newPage) => setPage(newPage)}
          addNewRowButtonPermission={PERMISSIONS.ROLE.CREATE}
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
  headerTitle: (t) => t("navigation.roles"),
})(Roles);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

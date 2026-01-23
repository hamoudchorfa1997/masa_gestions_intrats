import { withAppLayout } from "@/components/layout/withAppLayout";
import { Table } from "@/components/tables";
import { Eye, Edit } from "lucide-react";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "next-i18next";
import React, { useState } from "react";
import { useUtilisateurs } from "@/lib/api/hooks/useUtilisateurs";
import { useRouter } from "next/router";
import { useDebounce } from "use-debounce";

function Utilisateurs() {
  const { t } = useTranslation("common");
  const router = useRouter();
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 500);

  // Reset page when search changes
  React.useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const { data, isLoading } = useUtilisateurs({
    page,
    limit: pageSize,
    search: debouncedSearch,
  });

  const columns = [
    {
      header: t("fullName"),
      accessorKey: "fullName",
    },
    {
      header: t("userName"),
      accessorKey: "username",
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
          <button
            onClick={() =>
              router.push(`/administration/utilisateurs/${row.original._id}`)
            }
            className="bg-blue-50 hover:bg-blue-100 p-2 rounded-full text-blue-600 transition-colors"
            title="Voir"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() =>
              router.push(
                `/administration/utilisateurs/${row.original._id}/edit`,
              )
            }
            className="bg-green-50 hover:bg-green-100 p-2 rounded-full text-green-600 transition-colors"
            title="Modifier"
          >
            <Edit className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <Table
        columns={columns}
        data={data?.data || []}
        addNewRowButton={true}
        addNewRowButtonHref="/administration/utilisateurs/add"
        addNewRowButtonText="Ajouter un utilisateur"
        isSearchable={true}
        pageSizeOptions={[5, 10, 20]}
        pagination={
          data?.pagination || {
            pageSize: pageSize,
            page: page,
            total: 0,
            totalPages: 0,
          }
        }
        onPageChange={(newPage) => setPage(newPage)}
        onPageSizeChange={(newSize) => {
          setPageSize(newSize);
          setPage(1);
        }}
        onSearchChange={(searchTerm) => setSearch(searchTerm)}
        isLoading={isLoading}
      />
    </div>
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

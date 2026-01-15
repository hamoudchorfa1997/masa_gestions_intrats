import { withAppLayout } from "@/components/layout/withAppLayout";
import { Table } from "@/components/tables";
import { Eye, Edit } from "lucide-react";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "next-i18next";
import React, { useState } from "react";
import { useBeneficiaires } from "@/lib/api/hooks/useBeneficiaires";
import { useRouter } from "next/router";
import { useDebounce } from "use-debounce";

function Beneficiaires() {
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

  const { data, isLoading } = useBeneficiaires({
    page,
    limit: pageSize,
    search: debouncedSearch,
  });
  
  const columns = [
    {
      header: t("beneficiaires.nni"),
      accessorKey: "nni",
    },
    {
      header: t("beneficiaires.fullName"),
      accessorKey: "nameFr",
    },
    {
      header: t("beneficiaires.phone"),
      accessorKey: "phoneNumber",
      cell: ({ row }: any) => row.original.phoneNumber || "-",
    },
    {
      header: "Genre",
      accessorKey: "gender",
    },
    {
      header: "Actions",
      accessorKey: "actions",
      cell: ({ row }: any) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              router.push(`/approvisionnement/beneficiaires/${row.original._id}`)
            }
            className="bg-blue-50 hover:bg-blue-100 p-2 rounded-full text-blue-600 transition-colors"
            title="Voir">
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() =>
              router.push(`/approvisionnement/beneficiaires/${row.original._id}/edit`)
            }
            className="bg-green-50 hover:bg-green-100 p-2 rounded-full text-green-600 transition-colors"
            title="Modifier">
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
        addNewRowButtonHref="/approvisionnement/beneficiaires/add"
        addNewRowButtonText={t("beneficiaires.add")}
        isSearchable={true}
        pageSizeOptions={[5, 10, 20]}
        pagination={data?.pagination || {
          pageSize: pageSize,
          page: page,
          total: 0,
          totalPages: 0,
        }}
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
  headerTitle: (t) => t("navigation.beneficiaires"),
})(Beneficiaires);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

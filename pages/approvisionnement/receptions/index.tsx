// import { withAppLayout } from "@/components/layout/withAppLayout";
// import { GetStaticPropsContext } from "next";
// import { serverSideTranslations } from "next-i18next/serverSideTranslations";
// import React from "react";

// function Receptions() {
//   return <div>Page Receptions</div>;
// }

// export default withAppLayout({
//   headerTitle: (t) => t("navigations.receptions"),
// })(Receptions);

// export async function getStaticProps({ locale }: GetStaticPropsContext) {
//   return {
//     props: {
//       ...(await serverSideTranslations(locale ?? "fr", ["common"])),
//     },
//   };
// }
import { withAppLayout } from "@/components/layout/withAppLayout";
import { Table } from "@/components/tables";
import { Pencil } from "lucide-react";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import React, { useState } from "react";

import { useProducts, useDeleteProduct } from "@/lib/api/hooks/useProduct";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/router";
import { useMemo } from "react";
import { useDebounce } from "use-debounce";
import { useTranslation } from "react-i18next";

function Settings() {
  const router = useRouter();
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 500);

  const { t } = useTranslation();

  // Reset page when search changes
  React.useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const { data, isLoading } = useProducts({
    page,
    limit: pageSize,
    search: debouncedSearch,
  });

  const deleteMutation = useDeleteProduct();

  const handleDelete = async (id: string) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer ce produit ?")) {
      await deleteMutation.mutateAsync(id);
    }
  };

  const columns = [
    {
      header: t('name'),
      accessorKey: "name",
    },
    {
      header: t('unit'),
      accessorKey: "unit",
      cell: ({ row }: any) => (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
           {t(row.original.unit)} 
        </span>
      ),
    },
    {
      header: t('capacite Poduit Par Hictar'),
      accessorKey: "capacityHa",
    },
    {
      header: "",
      accessorKey: "actions",
      cell: ({ row }: any) => (
        <div className="flex items-center">
            
          <button
            onClick={() =>
              router.push(`/administration/settings/${row.original._id}`)
            }
            className="bg-blue-50 hover:bg-blue-100 p-2 rounded-full text-blue-500 transition-colors"
            title={t("common.edit")}>
            <Pencil className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  const paginationData = useMemo(
    () => ({
      page: data?.pagination.page || 1,
      pageSize: data?.pagination.limit || 10,
      total: data?.pagination.total || 0,
      totalPages: data?.pagination.totalPages || 0,
    }),
    [data]
  );

  return (
    <div>
      <Table
        columns={columns}
        data={data?.data || []}
        loading={isLoading}
        addNewRowButton={true}
        addNewRowButtonHref="/approvisionnement/receptions/add"
        addNewRowButtonText= {t("common.add")}
        isSearchable={true}
        searchValue={search}
        onSearchChange={setSearch}
        useBackendSearch={true}
        pageSizeOptions={[5, 10, 20, 50]}
        pagination={paginationData}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
      />
    </div>
  );
}

export default withAppLayout({
   headerTitle: (t) => t("navigations.receptions"),
 })(Settings);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

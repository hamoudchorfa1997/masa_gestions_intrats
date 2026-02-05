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
import { useStock, useStocks } from "@/lib/api/hooks/useStock";

function Entrepots() {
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

  const { data, isLoading } = useStocks({
    page,
    limit: pageSize,
    search: debouncedSearch,
  });

  const columns = [
    {
      header: t("name"),
      accessorKey: "name",
    },
    {
      header: t("location"),
      accessorKey: "location",
    },
    {
      header: "",
      accessorKey: "actions",
      cell: ({ row }: any) => (
        <div className="flex items-center">
          <button
            onClick={() =>
              router.push(`/settings/warehouses/${row.original._id}`)
            }
            className="bg-blue-50 hover:bg-blue-100 p-2 rounded-full text-blue-500 transition-colors"
            title={t("common.edit")}
          >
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
    [data],
  );

  return (
    <div>
      <Table
        columns={columns}
        data={data?.data || []}
        loading={isLoading}
        addNewRowButton={true}
        addNewRowButtonHref="/settings/warehouses/add"
        addNewRowButtonText={t("common.add")}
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
  headerTitle: (t) => t("navigation.warehouses"),
})(Entrepots);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

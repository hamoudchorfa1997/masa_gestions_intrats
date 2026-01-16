import { withAppLayout } from "@/components/layout/withAppLayout";
import { Table } from "@/components/tables";
import { Eye } from "lucide-react";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import React, { useState } from "react";

import { useBeneficiaires } from "@/lib/api/hooks/useBeneficiaire";
import { useRouter } from "next/router";
import { useMemo } from "react";
import { useDebounce } from "use-debounce";
import { useTranslation } from "react-i18next";

function Beneficiaires() {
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
      accessorKey: "nomComplet",
      cell: ({ row }: any) => row.original.nameFr + " " + row.original.prenomFr,
    },
    {
      header: t("beneficiaires.phone"),
      accessorKey: "phoneNumber",
    },
    {
      header: t("beneficiaires.allocatedQuantity"),
      accessorKey: "quantiteAllouee",
      cell: ({ row }: any) => (
        <span className="bg-gray-200 px-3 py-1 rounded text-sm">
          {row.original.quantiteAllouee} ({t("beneficiaires.unit")})
        </span>
      ),
    },
    {
      header: t("beneficiaires.center"),
      accessorKey: "centre",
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
        addNewRowButtonHref="/approvisionnement/beneficiaires/add"
        addNewRowButtonText={t("beneficiaires.add")}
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
  headerTitle: (t) => t("navigation.beneficiaires"),
})(Beneficiaires);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

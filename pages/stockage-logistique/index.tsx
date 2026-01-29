import { withAppLayout } from "@/components/layout/withAppLayout";
import { Table } from "@/components/tables";
import { Eye, Edit2Icon } from "lucide-react";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useState } from "react";
import React from "react";

import { useStocks } from "@/lib/api/hooks/useStock";
import { useRouter } from "next/router";
import { useMemo } from "react";
import { useDebounce } from "use-debounce";
import { useTranslation } from "react-i18next";
import Link from "next/link";

function StockageAndLogistique() {
  const router = useRouter();
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 500);

  // Reset page when search changes
  React.useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const { data: stocks, isLoading } = useStocks({
    page,
    limit: pageSize,
    search: debouncedSearch,
  });

  const columns = [
    {
      header: t("common.warehouse") || "Entrepôt",
      accessorKey: "name",
      cell: ({ row }: any) => row.original.name ?? "-",
    },
    {
      header: t("common.product") || "Produit",
      accessorKey: "stocks",
      meta: {
        cellClassName: "!p-0",
      },
      cell: ({ row }: any) => {
        const stocks = row.original.stocks;
        if (!stocks?.length) return "-";

        return (
          <div>
            {stocks.map((stock: any, i: number) => (
              <div
                key={i}
                className={
                  i !== stocks.length - 1 ? "border-b border-gray-300" : ""
                }>
                <div className="px-5 py-2.5">
                  {stock.product?.name || "Produit inconnu"}
                </div>
              </div>
            ))}
          </div>
        );
      },
    },
    {
      header: t("common.theoretical_quantity") || "Quantité Théorique",
      accessorKey: "stocks",
      meta: {
        cellClassName: "!p-0",
      },
      cell: ({ row }: any) => {
        const stocks = row.original.stocks;
        if (!stocks?.length) return "-";

        return (
          <div>
            {stocks.map((stock: any, i: number) => (
              <div
                key={i}
                className={
                  i !== stocks.length - 1 ? "border-b border-gray-300" : ""
                }>
                <div className="px-5 py-2.5">
                  {stock.theoreticalQuantity} {stock.product?.unit || ""}
                </div>
              </div>
            ))}
          </div>
        );
      },
    },
    {
      header: t("common.actual_quantity") || "Quantité Réelle",
      accessorKey: "stocks",
      meta: {
        cellClassName: "!p-0",
      },
      cell: ({ row }: any) => {
        const stocks = row.original.stocks;
        if (!stocks?.length) return "-";

        return (
          <div>
            {stocks.map((stock: any, i: number) => (
              <div
                key={i}
                className={
                  i !== stocks.length - 1 ? "border-b border-gray-300" : ""
                }>
                <div className="px-5 py-2.5">
                  {stock.actualQuantity} {stock.product?.unit || ""}
                </div>
              </div>
            ))}
          </div>
        );
      },
    },
    {
      header: t("common.difference") || "Différence",
      accessorKey: "stocks",
      meta: {
        cellClassName: "!p-0",
      },
      cell: ({ row }: any) => {
        const stocks = row.original.stocks;
        if (!stocks?.length) return "-";

        return (
          <div>
            {stocks.map((stock: any, i: number) => {
              const difference =
                stock.actualQuantity - stock.theoreticalQuantity;
              let indicatorColor = "text-gray-400"; // Equal
              let icon = "−";

              if (difference > 0) {
                indicatorColor = "text-green-500";
                icon = "+";
              } else if (difference < 0) {
                indicatorColor = "text-red-500";
                icon = "−";
              }

              return (
                <div
                  key={i}
                  className={
                    i !== stocks.length - 1 ? "border-b border-gray-300" : ""
                  }>
                  <div className="px-5 py-2.5">
                    <span className={indicatorColor}>
                      {icon} {Math.abs(difference)} {stock.product?.unit || ""}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        );
      },
    },
    {
      header: t("common.last_verified") || "Dernière Vérification",
      accessorKey: "stocks",
      meta: {
        cellClassName: "!p-0",
      },
      cell: ({ row }: any) => {
        const stocks = row.original.stocks;
        if (!stocks?.length) return "-";

        return (
          <div>
            {stocks.map((stock: any, i: number) => (
              <div
                key={i}
                className={
                  i !== stocks.length - 1 ? "border-b border-gray-300" : ""
                }>
                <div className="px-5 py-2.5">
                  {stock.lastVerifiedAt
                    ? new Date(stock.lastVerifiedAt).toLocaleDateString(
                        "fr-FR",
                        {
                          year: "numeric",
                          month: "2-digit",
                          day: "2-digit",
                        },
                      )
                    : "-"}
                </div>
              </div>
            ))}
          </div>
        );
      },
    },
    {
      header: t("actions.actions") || "Actions",
      accessorKey: "_id",
      cell: ({ row }: any) => {
        return (
          <div className="flex gap-2">
            {/* VIEW */}
            <Link
              href={`/stockage-logistique/${row.original._id}`}
              className="bg-gray-100 hover:bg-gray-200 p-2 rounded-full text-gray-600 transition-colors"
              title={t("actions.view")}>
              <Eye className="w-4 h-4" />
            </Link>

            {/* EDIT */}
            <Link
              href={`/stockage-logistique/${row.original._id}/edit`}
              className="bg-gray-100 hover:bg-gray-200 p-2 rounded-full text-gray-600 transition-colors"
              title={t("actions.edit")}>
              <Edit2Icon className="w-4 h-4" />
            </Link>
          </div>
        );
      },
    },
  ];

  const paginationData = useMemo(
    () => ({
      page: stocks?.pagination.page || 1,
      pageSize: stocks?.pagination.limit || 10,
      total: stocks?.pagination.total || 0,
      totalPages: stocks?.pagination.totalPages || 0,
    }),
    [stocks],
  );

  return (
    <div>
      <Table
        columns={columns}
        data={stocks?.data || []}
        loading={isLoading}
        addNewRowButton={true}
        addNewRowButtonText={t("common.new") || "Nouveau"}
        addNewRowButtonHref="/stockage-logistique/add"
        isSearchable={true}
        onSearchChange={setSearch}
        searchValue={search}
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
  headerTitle: (t) => t("navigation.stockage-logistique"),
})(StockageAndLogistique);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

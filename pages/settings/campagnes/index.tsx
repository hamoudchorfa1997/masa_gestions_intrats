import { withAppLayout } from "@/components/layout/withAppLayout";
import { Table } from "@/components/tables";
import { DollarSign, Edit2Icon, Eye, Goal, TreesIcon } from "lucide-react";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import React, { use, useState } from "react";

import { useCampagnes, useDeleteCampagne } from "@/lib/api/hooks/useCampagnes";
import { format } from "date-fns";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/router";
import { useMemo } from "react";
import { useDebounce } from "use-debounce";
import { useTranslation } from "react-i18next";
import Edit from "../[id]-exemple/edit";

function Campagne() {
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

  const { data, isLoading } = useCampagnes({
    page,
    limit: pageSize,
    search: debouncedSearch,
  });

  const deleteMutation = useDeleteCampagne();

  const handleDelete = async (id: string) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cette campagne ?")) {
      await deleteMutation.mutateAsync(id);
    }
  };

  const columns = [
    {
      header: t("campaign.name"),
      accessorKey: "name",
    },
    {
      header: t("campaign.start_date"),
      accessorKey: "startDateAt",
      cell: ({ row }: any) =>
        row.original.startDateAt
          ? format(new Date(row.original.startDateAt), "dd/MM/yyyy")
          : "-",
    },
    {
      header: t("campaign.end_date"),
      accessorKey: "endDateAt",
      cell: ({ row }: any) =>
        row.original.endDateAt
          ? format(new Date(row.original.endDateAt), "dd/MM/yyyy")
          : "-",
    },
    {
      header: t("campaign.status"),
      accessorKey: "status",
      cell: ({ row }: any) => {
        const status = row.original.status;
        return (
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              status === "OPEN"
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {status === "OPEN" ? t("campaign.open") : t("campaign.closed")}
          </span>
        );
      },
    },
    {
      header: t("campaign.settings"),
      cell: ({ row }: any) => (
        <div className="text-xs text-gray-600">
          {row.original.settings.slice(0, 2).map((s: any, i: number) => (
            <div key={i}>
              <span title={t("campaign.unit_price")}>
                <DollarSign className="inline-block w-4 h-4 mr-1" />
              </span>{" "}
              {s.unitPrice} |{" "}
              <span title="Dose par hectare">
                <TreesIcon className="inline-block w-4 h-4 mr-1" />
              </span>{" "}
              {s.dosePerHa} |{" "}
              <span title={t("campaign.subsidy_rate")}>
                <Goal className="inline-block w-4 h-4 mr-1" />
              </span>{" "}
              {s.subsidyRate}%
            </div>
          ))}
          {row.original.settings.length > 2 && (
            <div>
              +{row.original.settings.length - 2} {t("common.others")}
            </div>
          )}
        </div>
      ),
    },
    {
      header: t("actions.actions"),
      accessorKey: "actions",
      cell: ({ row }: any) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              router.push(
                `/approvisionnement/campagnes/${row.original._id}/edit`
              )
            }
            className="bg-gray-100 hover:bg-gray-200 p-2 rounded-full text-gray-600 transition-colors"
            title="Voir"
          >
            <Edit2Icon className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(row.original._id)}
            className="bg-red-50 hover:bg-red-100 p-2 rounded-full text-red-500 transition-colors"
            title="Supprimer"
          >
            <Trash2 className="w-4 h-4" />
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
        addNewRowButtonHref="/approvisionnement/campagnes/add"
        addNewRowButtonText={t("common.add")}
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
  headerTitle: (t) => t("navigation.campaigns"),
})(Campagne);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

import Loader from "@/components/layout/Loader";
import { withAppLayout } from "@/components/layout/withAppLayout";
import Restricted from "@/components/restricted/Restricted";
import { Table } from "@/components/tables/Table";
import { PERMISSIONS } from "@/constants/permissions";
import { INVENTAIRE_STATUS } from "@/constants/status";
import { useCampagnes } from "@/lib/api/hooks/useCampagnes";
import { useEntrepots } from "@/lib/api/hooks/useEntrepots";
import { useInventories } from "@/lib/api/hooks/useInventory";
import { format } from "date-fns";
import { is } from "date-fns/locale";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import React, { useState } from "react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useDebounce } from "use-debounce";

function InventoryPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 500);
  const { data: entrepots } = useEntrepots({ page: 1, limit: 100 });
  const { entrepotId: queryEntrepot, campaignId: queryCampaign } = router.query;

  // Reset page when search changes
  React.useEffect(() => {
    setPage(1);
    if (queryEntrepot) setSelectedEntrepot(queryEntrepot as string);
    if (queryCampaign) setSelectedCampaign(queryCampaign as string);
  }, [queryEntrepot, queryCampaign, debouncedSearch]);
  const [selectedEntrepot, setSelectedEntrepot] = useState<string>(
    (queryEntrepot as string) || "",
  );
  const [selectedCampaign, setSelectedCampaign] = useState<string>(
    (queryCampaign as string) || "",
  );
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [selectedInventoryDate, setSelectedInventoryDate] =
    useState<string>("");

  const { data: inventories, isLoading } = useInventories({
    page,
    limit: pageSize,
    search: debouncedSearch,
    entrepotId: selectedEntrepot,
    campaignId: selectedCampaign,
    status: selectedStatus,
    inventoryAt: selectedInventoryDate,
  });

  const paginationData = useMemo(
    () => ({
      page: inventories?.pagination.page || 1,
      pageSize: inventories?.pagination.limit || 10,
      total: inventories?.pagination.total || 0,
      totalPages: inventories?.pagination.totalPages || 0,
    }),
    [inventories],
  );

  const columns = [
    {
      header: t("inventory.warehouse"),
      accessorKey: "entrepot",
      cell: ({ row }: any) => row.original.entrepotId?.name || "-",
    },
    {
      header: t("inventory.product"),
      accessorKey: "product",
      cell: ({ row }: any) => (
        <div>
          <div className="font-medium text-gray-900">
            {row.original.productId.name}
          </div>
          <div className="text-sm text-gray-500">
            {row.original.productId.unit}
          </div>
        </div>
      ),
    },
    {
      header: t("inventory.theoretical_quantity"),
      accessorKey: "theoreticalQuantity",
      cell: ({ row }: any) => {
        const value = row.original.theoreticalQuantity ?? 0;
        return typeof value === "number" ? value.toFixed(2) : "0.00";
      },
    },
    {
      header: t("inventory.physical_quantity"),
      accessorKey: "actualQuantity",
      cell: ({ row }: any) => {
        const value = row.original.actualQuantity ?? 0;
        return typeof value === "number" ? value.toFixed(2) : "0.00";
      },
    },
    {
      header: t("inventory.discrepancy"),
      accessorKey: "ecart",
      cell: ({ row }: any) => {
        const value = row.original.ecart ?? 0;
        return (
          <span
            className={`font-medium ${
              value > 0
                ? "text-green-600"
                : value < 0
                  ? "text-red-600"
                  : "text-gray-600"
            }`}
          >
            {value > 0 ? "+" : ""}
            {typeof value === "number" ? value.toFixed(2) : "0.00"}
          </span>
        );
      },
    },
    {
      header: t("inventory.status"),
      accessorKey: "status",
      cell: ({ row }: any) => {
        const status = row.original.status;
        return (
          <span
            className={`px-2 py-1 text-xs rounded ${
              status === "OK"
                ? "bg-green-100 text-green-800"
                : status === "EXCESS"
                  ? "bg-blue-100 text-blue-800"
                  : "bg-red-100 text-red-800"
            }`}
          >
            {status === "OK"
              ? t("inventory.status_ok")
              : status === "EXCESS"
                ? t("inventory.status_excess")
                : t("inventory.status_shortage")}
          </span>
        );
      },
    },
    {
      header: t("inventory.comment"),
      accessorKey: "comment",
      cell: ({ row }: any) => row.original.comment || "-",
    },
    {
      header: t("inventory.last_inventory"),
      accessorKey: "inventoryAt",
      cell: ({ row }: any) =>
        row.original.inventoryAt
          ? format(new Date(row.original.inventoryAt), "dd/MM/yyyy ")
          : "-",
    },
  ];

  return (
    <Restricted permission={PERMISSIONS.INVENTAIRE.READ}>
      <div>
        <Table
          columns={columns}
          data={inventories?.data || []}
          loading={isLoading}
          isSearchable={true}
          pagination={paginationData}
          pageSizeOptions={[5, 10, 20]}
          onPageChange={(newPage) => setPage(newPage)}
          onPageSizeChange={(newSize) => {
            setPageSize(newSize);
            setPage(1);
          }}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          filters={[
            {
              key: "entrepotId",

              placeholder: t("inventory.warehouse"),
              options: (entrepots?.data ?? []).map((entrepot: any) => ({
                label: entrepot.name,

                value: entrepot._id,
              })),
              onValueChange: (value) => {
                setSelectedEntrepot(value);
                setPage(1);
              },
              value: selectedEntrepot,
            },
            {
              key: "status",
              placeholder: t("inventory.status"),
              options: Object.values(INVENTAIRE_STATUS).map((status) => ({
                label: t(`inventory.status_${status.toLowerCase()}`),
                value: status,
              })),
              onValueChange: (value) => {
                setSelectedStatus(value);
                setPage(1);
              },
              value: selectedStatus,
            },
            {
              key: "inventoryAt",
              placeholder: t("inventory.last_inventory"),
              type: "date",
              onValueChange: (value) => {
                setSelectedInventoryDate(value);
                setPage(1);
              },
              value: selectedInventoryDate,
            },
          ]}
          searchValue={search}
          useBackendSearch={true}
          addNewRowButton={true}
          addNewRowButtonHref="/inventaire/add"
          addNewRowButtonText={t("common.add")}
          addNewRowButtonPermission={PERMISSIONS.INVENTAIRE.CREATE}
        />
      </div>
    </Restricted>
  );
}
export default withAppLayout({
  headerTitle: (t) => t("navigation.inventaire"),
})(InventoryPage);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

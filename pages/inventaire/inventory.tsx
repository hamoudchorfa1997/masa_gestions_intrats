import React, { useState, useMemo } from "react";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { format } from "date-fns";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { Table } from "@/components/tables";
import {
  useInventories,
  useInventorySynthesis,
  useRecalculateInventory,
  useUpdatePhysicalInventory,
} from "@/lib/api/hooks/useInventory";
import { useEntrepots } from "@/lib/api/hooks/useEntrepots";
import { Eye, RefreshCw, Download } from "lucide-react";
import FIFOLotsModal from "@/components/inventaire/FIFOLotsModal";
import SynthesisCards from "@/components/inventaire/SynthesisCards";

function Inventory() {
  const router = useRouter();
  const { t } = useTranslation();

  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [selectedEntrepot, setSelectedEntrepot] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [viewMode, setViewMode] = useState<"list" | "synthesis">("list");
  const [editingQuantities, setEditingQuantities] = useState<
    Record<string, number>
  >({});

  // Modals state
  const [fifoLotsModal, setFifoLotsModal] = useState<{
    isOpen: boolean;
    entrepotId?: string;
    productId?: string;
  }>({ isOpen: false });

  // Fetch data
  const { data: entrepots } = useEntrepots({ page: 1, limit: 100 });
  const { data: inventories, isLoading } = useInventories({
    page,
    limit: pageSize,
    search,
    entrepotId: selectedEntrepot,
    status: selectedStatus,
  });
  const { data: synthesis, isLoading: isLoadingSynthesis } =
    useInventorySynthesis(selectedEntrepot || undefined);

  // Mutations
  const recalculateMutation = useRecalculateInventory();
  const updatePhysicalMutation = useUpdatePhysicalInventory();

  // Handle recalculate
  const handleRecalculate = async () => {
    if (confirm(t("inventory.confirm_recalculate"))) {
      try {
        await recalculateMutation.mutateAsync(selectedEntrepot || undefined);
        alert(t("inventory.recalculate_success"));
      } catch (error) {
        alert(t("inventory.recalculate_error"));
      }
    }
  };

  // Handle export synthesis
  const handleExport = () => {
    const url = selectedEntrepot
      ? `/api/inventory/export?entrepotId=${selectedEntrepot}`
      : `/api/inventory/export`;
    window.open(url, "_blank");
  };

  // Handle view FIFO lots
  const handleViewFIFOLots = (entrepotId: string, productId: string) => {
    setFifoLotsModal({
      isOpen: true,
      entrepotId,
      productId,
    });
  };

  // Handle physical quantity change
  const handlePhysicalQuantityChange = (id: string, value: number) => {
    setEditingQuantities((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  // Handle save physical quantity
  const handleSavePhysicalQuantity = async (id: string) => {
    const newQuantity = editingQuantities[id];
    if (newQuantity === undefined) return;

    try {
      await updatePhysicalMutation.mutateAsync({
        id,
        actualQuantity: newQuantity,
      });
      // Remove from editing state after successful save
      setEditingQuantities((prev) => {
        const newState = { ...prev };
        delete newState[id];
        return newState;
      });
    } catch (error) {
      alert(t("inventory.update_error"));
    }
  };

  // Calculate discrepancy for inline editing
  const calculateDiscrepancy = (theoretical: number, physical: number) => {
    return physical - theoretical;
  };

  // Get discrepancy status
  const getDiscrepancyStatus = (discrepancy: number) => {
    if (discrepancy === 0) return "OK";
    if (discrepancy > 0) return "EXCESS";
    return "SHORTAGE";
  };

  // Table columns for list view
  const listColumns = [
    {
      header: t("inventory.warehouse"),
      accessorKey: "entrepotId.name",
      cell: ({ row }: any) => row.original.entrepotId?.name || "-",
    },
    {
      header: t("inventory.product"),
      accessorKey: "productId.name",
      cell: ({ row }: any) => {
        const product = row.original.productId;
        return product ? `${product.name} (${product.unit})` : "-";
      },
    },
    {
      header: t("inventory.theoretical_quantity"),
      accessorKey: "theoreticalQuantity",
      cell: ({ row }: any) =>
        row.original.theoreticalQuantity?.toFixed(2) || "0.00",
    },
    {
      header: t("inventory.physical_quantity"),
      accessorKey: "actualQuantity",
      cell: ({ row }: any) => {
        const id = row.original._id;
        const currentValue =
          editingQuantities[id] !== undefined
            ? editingQuantities[id]
            : row.original.actualQuantity || 0;

        return (
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="0.01"
              min="0"
              value={currentValue}
              onChange={(e) =>
                handlePhysicalQuantityChange(
                  id,
                  parseFloat(e.target.value) || 0,
                )
              }
              className="w-24 px-2 py-1 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {editingQuantities[id] !== undefined && (
              <button
                onClick={() => handleSavePhysicalQuantity(id)}
                disabled={updatePhysicalMutation.isPending}
                className="px-2 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700 disabled:opacity-50"
              >
                {t("common.save")}
              </button>
            )}
          </div>
        );
      },
    },
    {
      header: t("inventory.discrepancy"),
      accessorKey: "discrepancy",
      cell: ({ row }: any) => {
        const id = row.original._id;
        const physicalQty =
          editingQuantities[id] !== undefined
            ? editingQuantities[id]
            : row.original.actualQuantity || 0;
        const theoreticalQty = row.original.theoreticalQuantity || 0;
        const discrepancy = calculateDiscrepancy(theoreticalQty, physicalQty);

        const color =
          discrepancy > 0
            ? "text-green-600"
            : discrepancy < 0
              ? "text-red-600"
              : "text-gray-600";
        return (
          <span className={`${color} font-medium`}>
            {discrepancy > 0 ? "+" : ""}
            {discrepancy.toFixed(2)}
          </span>
        );
      },
    },
    {
      header: t("inventory.status"),
      accessorKey: "status",
      cell: ({ row }: any) => {
        const id = row.original._id;
        const physicalQty =
          editingQuantities[id] !== undefined
            ? editingQuantities[id]
            : row.original.actualQuantity || 0;
        const theoreticalQty = row.original.theoreticalQuantity || 0;
        const discrepancy = calculateDiscrepancy(theoreticalQty, physicalQty);
        const status = getDiscrepancyStatus(discrepancy);

        const statusColors: any = {
          OK: "bg-green-100 text-green-800",
          EXCESS: "bg-blue-100 text-blue-800",
          SHORTAGE: "bg-red-100 text-red-800",
        };
        return (
          <span
            className={`px-2 py-1 rounded text-xs font-medium ${
              statusColors[status] || "bg-gray-100 text-gray-800"
            }`}
          >
            {t(`inventory.status_${status.toLowerCase()}`)}
          </span>
        );
      },
    },
    {
      header: t("inventory.last_inventory"),
      accessorKey: "lastInventoryAt",
      cell: ({ row }: any) =>
        row.original.lastInventoryAt
          ? format(new Date(row.original.lastInventoryAt), "dd/MM/yyyy")
          : "-",
    },
    {
      header: t("actions.actions"),
      accessorKey: "_id",
      cell: ({ row }: any) => (
        <div className="flex gap-2">
          <button
            onClick={() =>
              handleViewFIFOLots(
                row.original.entrepotId._id,
                row.original.productId._id,
              )
            }
            className="text-blue-600 hover:text-blue-800"
            title={t("inventory.view_fifo_lots")}
          >
            <Eye size={18} />
          </button>
        </div>
      ),
    },
  ];

  // Table columns for synthesis view
  const synthesisColumns = [
    {
      header: t("inventory.warehouse"),
      accessorKey: "entrepotName",
    },
    {
      header: t("inventory.product"),
      accessorKey: "productName",
      cell: ({ row }: any) =>
        `${row.original.productName} (${row.original.productUnit})`,
    },
    {
      header: t("inventory.theoretical_quantity"),
      accessorKey: "theoreticalQuantity",
      cell: ({ row }: any) => row.original.theoreticalQuantity.toFixed(2),
    },
    {
      header: t("inventory.physical_quantity"),
      accessorKey: "physicalQuantity",
      cell: ({ row }: any) => row.original.physicalQuantity.toFixed(2),
    },
    {
      header: t("inventory.discrepancy"),
      accessorKey: "discrepancy",
      cell: ({ row }: any) => {
        const discrepancy = row.original.discrepancy;
        const color =
          discrepancy > 0
            ? "text-green-600"
            : discrepancy < 0
              ? "text-red-600"
              : "text-gray-600";
        return <span className={color}>{discrepancy.toFixed(2)}</span>;
      },
    },
    {
      header: t("inventory.discrepancy_percentage"),
      accessorKey: "discrepancyPercentage",
      cell: ({ row }: any) => {
        const percentage = row.original.discrepancyPercentage;
        const color =
          percentage > 0
            ? "text-green-600"
            : percentage < 0
              ? "text-red-600"
              : "text-gray-600";
        return <span className={color}>{percentage.toFixed(2)}%</span>;
      },
    },
    {
      header: t("inventory.status"),
      accessorKey: "status",
      cell: ({ row }: any) => {
        const status = row.original.status;
        const statusColors: any = {
          OK: "bg-green-100 text-green-800",
          EXCESS: "bg-blue-100 text-blue-800",
          SHORTAGE: "bg-red-100 text-red-800",
        };
        return (
          <span
            className={`px-2 py-1 rounded text-xs font-medium ${
              statusColors[status] || "bg-gray-100 text-gray-800"
            }`}
          >
            {t(`inventory.status_${status.toLowerCase()}`)}
          </span>
        );
      },
    },
  ];

  const paginationData = useMemo(
    () => ({
      page: inventories?.pagination.page || 1,
      pageSize: inventories?.pagination.limit || 10,
      total: inventories?.pagination.total || 0,
      totalPages: inventories?.pagination.totalPages || 0,
    }),
    [inventories],
  );

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setViewMode("list")}
            className={`px-4 py-2 rounded ${
              viewMode === "list"
                ? "bg-blue-600 text-white"
                : "bg-gray-200 text-gray-700"
            }`}
          >
            {t("inventory.list_title")}
          </button>
          <button
            onClick={() => setViewMode("synthesis")}
            className={`px-4 py-2 rounded ${
              viewMode === "synthesis"
                ? "bg-blue-600 text-white"
                : "bg-gray-200 text-gray-700"
            }`}
          >
            {t("inventory.synthesis_title")}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleRecalculate}
            disabled={recalculateMutation.isPending}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
          >
            <RefreshCw size={18} />
            {t("inventory.recalculate")}
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
          >
            <Download size={18} />
            {t("inventory.export_synthesis")}
          </button>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
        <p className="text-sm text-blue-800">
          <strong>{t("inventory.instructions")}:</strong>{" "}
          {t("inventory.enter_physical_counts")}
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow space-y-4">
        <h3 className="font-semibold text-lg">{t("common.filters")}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              {t("inventory.select_warehouse")}
            </label>
            <select
              value={selectedEntrepot}
              onChange={(e) => setSelectedEntrepot(e.target.value)}
              className="w-full px-3 py-2 border rounded"
            >
              <option value="">{t("inventory.all_warehouses")}</option>
              {entrepots?.data.map((entrepot: any) => (
                <option key={entrepot._id} value={entrepot._id}>
                  {entrepot.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              {t("inventory.filter_by_status")}
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 border rounded"
            >
              <option value="">{t("inventory.all_status")}</option>
              <option value="OK">{t("inventory.status_ok")}</option>
              <option value="EXCESS">{t("inventory.status_excess")}</option>
              <option value="SHORTAGE">{t("inventory.status_shortage")}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Statistics Cards (only in synthesis view) */}
      {viewMode === "synthesis" && synthesis && (
        <SynthesisCards data={synthesis} />
      )}

      {/* Table */}
      {viewMode === "list" ? (
        <Table
          columns={listColumns}
          data={inventories?.data || []}
          loading={isLoading}
          isSearchable={true}
          onSearchChange={setSearch}
          searchValue={search}
          useBackendSearch={true}
          pageSizeOptions={[5, 10, 20, 50]}
          pagination={paginationData}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      ) : (
        <Table
          columns={synthesisColumns}
          data={synthesis?.synthesis || []}
          loading={isLoadingSynthesis}
          isSearchable={false}
        />
      )}

      {/* Modals */}
      <FIFOLotsModal
        isOpen={fifoLotsModal.isOpen}
        onClose={() => setFifoLotsModal({ isOpen: false })}
        entrepotId={fifoLotsModal.entrepotId}
        productId={fifoLotsModal.productId}
      />
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("inventory.title"),
})(Inventory);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

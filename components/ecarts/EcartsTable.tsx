import React, { useMemo, useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { useTranslation } from "react-i18next";
import { useDebounce } from "use-debounce";
import toast from "react-hot-toast";

import { Table } from "@/components/tables/Table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, CheckCircle, XCircle, FileText, Zap } from "lucide-react";

import EcartDetailsModal from "./EcartDetailsModal";
import JustificationForm from "./JustificationForm";
import StockAdjustmentForm from "./StockAdjustmentForm";

import {
  useEcarts,
  useValidateEcart,
  useRejectEcart,
} from "@/lib/api/hooks/useEcarts";
import { IEcart } from "@/lib/api/services/ecarts";
import {
  getStatusColor,
  getStatusLabel,
  getTypeShortLabel,
  formatDiscrepancyPercentage,
  formatDateOnly,
  getAvailableActions,
} from "@/lib/ecarts-utils";
import { FilterConfig } from "@/components/tables/TableToolbar";

export default function EcartsTable() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [typeFilter, setTypeFilter] = useState<string>("");
  const [selectedEcart, setSelectedEcart] = useState<IEcart | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showJustificationForm, setShowJustificationForm] = useState(false);
  const [showStockAdjustmentForm, setShowStockAdjustmentForm] = useState(false);

  const [debouncedSearch] = useDebounce(searchValue, 300);

  // Fetch ecarts using the hook
  const { data, isLoading, refetch } = useEcarts({
    page,
    limit: pageSize,
    search: debouncedSearch,
    status: statusFilter || undefined,
    type: typeFilter || undefined,
  });

  // Mutations
  const validateMutation = useValidateEcart();
  const rejectMutation = useRejectEcart();

  const handleViewDetails = (ecart: IEcart) => {
    setSelectedEcart(ecart);
    setShowDetailsModal(true);
  };

  const handleAddJustification = (ecart: IEcart) => {
    setSelectedEcart(ecart);
    setShowJustificationForm(true);
  };

  const handleStockAdjustment = (ecart: IEcart) => {
    setSelectedEcart(ecart);
    setShowStockAdjustmentForm(true);
  };

  const handleValidate = async (ecartId: string) => {
    try {
      await validateMutation.mutateAsync(ecartId);
      toast.success(t("ecarts.messages.validated_successfully"));
      refetch();
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || t("ecarts.messages.validation_failed"),
      );
    }
  };

  const handleReject = async (ecartId: string) => {
    const rejectionReason = prompt(t("ecarts.enter_rejection_reason"));
    if (!rejectionReason) return;

    try {
      await rejectMutation.mutateAsync({ ecartId, reason: rejectionReason });
      toast.success(t("ecarts.messages.rejected_successfully"));
      refetch();
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || t("ecarts.messages.rejection_failed"),
      );
    }
  };

  {
    /* <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-2">


        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">{t("ecarts.all_status")}</option>
          <option value="PENDING">{t("status.pending")}</option>
          <option value="JUSTIFIED">{t("status.justified")}</option>
          <option value="VALIDATED">{t("status.validated")}</option>
          <option value="RESOLVED">{t("status.resolved")}</option>
          <option value="REJECTED">{t("status.rejected")}</option>
        </select>

        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">{t("ecarts.all_types")}</option>
          <option value="BL_PV">BL vs PV</option>
          <option value="PHYSICAL_SYSTEM">
            {t("ecarts.types.physical_vs_system")}
          </option>
          <option value="SALES_BANKING">
            {t("ecarts.types.sales_vs_banking")}
          </option>
        </select>
      </div> */
  }

  const tableFilter: FilterConfig[] = [
    {
      key: "status",
      type: "select",
      placeholder: t("ecarts.all_status"),
      onValueChange: (value: string) => {
        setStatusFilter(value);
        setPage(1);
      },
      options: [
        { value: "", label: t("ecarts.all_status") },
        { value: "PENDING", label: t("status.pending") },
        { value: "JUSTIFIED", label: t("status.justified") },
        { value: "VALIDATED", label: t("status.validated") },
        { value: "RESOLVED", label: t("status.resolved") },
        { value: "REJECTED", label: t("status.rejected") },
      ],
    },
    {
      key: "type",
      type: "select",
      placeholder: t("ecarts.all_types"),
      onValueChange: (value: string) => {
        setTypeFilter(value);
        setPage(1);
      },
      options: [
        { value: "", label: t("ecarts.all_types") },
        { value: "BL_PV", label: "BL vs PV" },
        {
          value: "PHYSICAL_SYSTEM",
          label: t("ecarts.types.physical_vs_system"),
        },
        { value: "SALES_BANKING", label: t("ecarts.types.sales_vs_banking") },
      ],
    },
  ];

  const columns: ColumnDef<IEcart>[] = useMemo(
    () => [
      {
        accessorKey: "type",
        header: t("ecarts.type"),
        cell: ({ row }) => (
          <span className="font-medium">
            {getTypeShortLabel(row.original.type)}
          </span>
        ),
      },
      {
        accessorKey: "description",
        header: t("ecarts.description"),
        cell: ({ row }) => (
          <span className="text-sm truncate max-w-xs">
            {row.original.description}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: t("common.status"),
        cell: ({ row }) => (
          <Badge className={getStatusColor(row.original.status)}>
            {t(getStatusLabel(row.original.status))}
          </Badge>
        ),
      },
      {
        accessorKey: "discrepancyValue",
        header: t("ecarts.discrepancy"),
        cell: ({ row }) => (
          <div className="text-sm">
            <span className="font-semibold text-red-600">
              {row.original.discrepancyValue}
            </span>
            <span className="text-gray-500 ml-2">
              ({formatDiscrepancyPercentage(row.original.discrepancyPercentage)}
              )
            </span>
          </div>
        ),
      },
      {
        accessorKey: "createdAt",
        header: t("common.date"),
        cell: ({ row }) => (
          <span className="text-sm">
            {formatDateOnly(row.original.createdAt)}
          </span>
        ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => {
          const availableActions = getAvailableActions(row.original);

          return (
            <div className="flex gap-2 flex-wrap">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleViewDetails(row.original)}
                title={t("common.view_details")}>
                <Eye className="w-4 h-4 mr-1" />
              </Button>

              {availableActions.includes("add_justification") && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleAddJustification(row.original)}
                  title={t("ecarts.add_justification")}>
                  <FileText className="w-4 h-4 mr-1" />
                </Button>
              )}

              {availableActions.includes("validate") && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleValidate(row.original._id)}
                  className="text-green-600"
                  title={t("common.validate")}>
                  <CheckCircle className="w-4 h-4 mr-1" />
                </Button>
              )}

              {availableActions.includes("reject") && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleReject(row.original._id)}
                  className="text-red-600"
                  title={t("common.reject")}>
                  <XCircle className="w-4 h-4 mr-1" />
                </Button>
              )}

              {availableActions.includes("stock_adjustment") && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleStockAdjustment(row.original)}
                  title={t("ecarts.stock_adjustment")}>
                  <Zap className="w-4 h-4 mr-1" />
                </Button>
              )}
            </div>
          );
        },
      },
    ],
    [t],
  );

  return (
    <div className="space-y-4">
      <Table
        data={data?.data || []}
        columns={columns}
        pagination={
          data?.pagination
            ? {
                page: data.pagination.page,
                pageSize: data.pagination.limit || pageSize,
                total: data.pagination.total,
                totalPages: data.pagination.totalPages,
              }
            : undefined
        }
        // filters={tableFilter}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        isSearchable={true}
        loading={isLoading}
        pageSizeOptions={[5, 10, 20, 50]}
      />

      {/* Details Modal */}
      {selectedEcart && showDetailsModal && (
        <EcartDetailsModal
          ecart={selectedEcart}
          open={showDetailsModal}
          onOpenChange={setShowDetailsModal}
          onRefresh={() => refetch()}
        />
      )}

      {/* Justification Form Modal */}
      {selectedEcart && showJustificationForm && (
        <JustificationForm
          ecartId={selectedEcart._id}
          open={showJustificationForm}
          onOpenChange={setShowJustificationForm}
          onSuccess={() => {
            refetch();
            setShowJustificationForm(false);
            setSelectedEcart(null);
          }}
        />
      )}

      {/* Stock Adjustment Form Modal */}
      {selectedEcart && showStockAdjustmentForm && (
        <StockAdjustmentForm
          ecartId={selectedEcart._id}
          open={showStockAdjustmentForm}
          onOpenChange={setShowStockAdjustmentForm}
          onSuccess={() => {
            refetch();
            setShowStockAdjustmentForm(false);
            setSelectedEcart(null);
          }}
        />
      )}
    </div>
  );
}

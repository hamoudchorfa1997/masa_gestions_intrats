import React, { useMemo, useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { useTranslation } from "react-i18next";
import { useDebounce } from "use-debounce";
import toast from "react-hot-toast";

import { Table } from "@/components/tables/Table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, Eye, CheckCircle, XCircle } from "lucide-react";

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
        header: t("common.created_at"),
        cell: ({ row }) => (
          <span className="text-sm">
            {formatDateOnly(row.original.createdAt)}
          </span>
        ),
      },
      {
        id: "actions",
        header: t("common.actions"),
        cell: ({ row }) => {
          const availableActions = getAvailableActions(row.original);

          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => handleViewDetails(row.original)}>
                  <Eye className="w-4 h-4 mr-2" />
                  {t("common.view_details")}
                </DropdownMenuItem>

                {availableActions.includes("add_justification") && (
                  <DropdownMenuItem
                    onClick={() => handleAddJustification(row.original)}>
                    {t("ecarts.add_justification")}
                  </DropdownMenuItem>
                )}

                {availableActions.includes("validate") && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => handleValidate(row.original._id)}>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      {t("common.validate")}
                    </DropdownMenuItem>
                  </>
                )}

                {availableActions.includes("reject") && (
                  <DropdownMenuItem
                    onClick={() => handleReject(row.original._id)}>
                    <XCircle className="w-4 h-4 mr-2" />
                    {t("common.reject")}
                  </DropdownMenuItem>
                )}

                {availableActions.includes("stock_adjustment") && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => handleStockAdjustment(row.original)}>
                      {t("ecarts.stock_adjustment")}
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    [t],
  );

  return (
    <div className="space-y-4">
      {/* <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-2">
        <div className="flex-1">
          <input
            type="text"
            placeholder={t("common.search")}
            value={searchValue}
            onChange={(e) => {
              setSearchValue(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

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
            {t("ecarts.type.physical_vs_system")}
          </option>
          <option value="SALES_BANKING">
            {t("ecarts.type.sales_vs_banking")}
          </option>
        </select>
      </div> */}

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

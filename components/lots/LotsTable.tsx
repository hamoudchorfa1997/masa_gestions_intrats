import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";
import { Table } from "@/components/tables";
import { IAvailableLot } from "@/lib/api/hooks/useLots";

interface LotsTableProps {
  lots: IAvailableLot[];
  isLoading: boolean;
  onTraceability?: (lot: IAvailableLot) => void;
  showEntrepot?: boolean;
}

export const LotsTable: React.FC<LotsTableProps> = ({
  lots,
  isLoading,
  onTraceability,
  showEntrepot = true,
}) => {
  const { t } = useTranslation();

  const getQualityColor = (status: string) => {
    switch (status.toUpperCase()) {
      case "GOOD":
        return "bg-green-100 text-green-800";
      case "DAMAGED":
        return "bg-red-100 text-red-800";
      case "PARTIAL":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getSourceTypeLabel = (sourceType: string) => {
    const labels: Record<string, string> = {
      RECEPTION: "🔵 Réception",
      TRANSFER: "➡️ Transfert",
      RETURN: "⬅️ Retour",
      MIGRATION: "📦 Migration",
    };
    return labels[sourceType] || sourceType;
  };

  const columns = useMemo(() => {
    const baseColumns = [
      {
        header: t("N° Lot"),
        accessorKey: "lotId",
        cell: ({ row }: any) => (
          <code className="bg-gray-100 px-2 py-1 rounded text-xs font-mono">
            {row.original.lotId}
          </code>
        ),
      },
      {
        header: t("Produit"),
        accessorKey: "product.name",
        cell: ({ row }: any) => row.original.productName || "N/A",
      },
    ];

    if (showEntrepot) {
      baseColumns.push({
        header: t("Entrepôt"),
        accessorKey: "entrepot.name",
        cell: ({ row }: any) => row.original.entrepotName || "N/A",
      });
    }

    baseColumns.push(
      {
        header: t("Quantité"),
        accessorKey: "quantity",
        cell: ({ row }: any) => (
          <span
            className={`px-3 py-1 rounded-full text-center block ${
              row.original.quantity === 0
                ? "bg-red-100 text-red-800"
                : "bg-green-100 text-green-800"
            }`}>
            {row.original.quantity}
          </span>
        ),
      },
      {
        header: t("Qualité"),
        accessorKey: "qualityStatus",
        cell: ({ row }: any) => (
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${getQualityColor(
              row.original.qualityStatus,
            )}`}>
            {row.original.qualityStatus}
          </span>
        ),
      },
      {
        header: t("Source"),
        accessorKey: "sourceType",
        cell: ({ row }: any) => getSourceTypeLabel(row.original.sourceType),
      },
      {
        header: t("Date d'entrée"),
        accessorKey: "enteredAt",
        cell: ({ row }: any) =>
          format(new Date(row.original.enteredAt), "dd/MM/yyyy"),
      },
    );

    if (onTraceability) {
      baseColumns.push({
        header: t("Actions"),
        accessorKey: "actions",
        cell: ({ row }: any) => (
          <button
            onClick={() => onTraceability(row.original)}
            className="text-blue-600 hover:text-blue-900 font-medium text-sm">
            {t("Tracer")} →
          </button>
        ),
      });
    }

    return baseColumns;
  }, [t, onTraceability, showEntrepot]);

  return (
    <Table
      data={lots}
      columns={columns}
      loading={isLoading}
      emptyStateMessage={t("Aucun lot trouvé")}
      isSearchable={false}
    />
  );
};

import { withAppLayout } from "@/components/layout/withAppLayout";
import { Table } from "@/components/tables";
import { Eye, Pencil } from "lucide-react";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "next-i18next";
import { useState } from "react";
import { useConventions } from "@/lib/api/hooks/useConventions";
import { useConsultations } from "@/lib/api/hooks/useConsultations";
import { useCampagnes } from "@/lib/api/hooks/useCampagnes";
import { format } from "date-fns";
import { useRouter } from "next/router";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

function Conventions() {
  const router = useRouter();
  const { t } = useTranslation("common");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);

  const { data, isLoading } = useConventions();

  // Fetch consultations with OFFERS_SELECTED status (need conventions)
  const { data: consultationsData, isLoading: consultationsLoading } =
    useConsultations({
      page: 1,
      limit: 100,
    });

  // Fetch campaigns to get current open campaign
  const { data: campagnesData } = useCampagnes({ page: 1, limit: 100 });
  const openCampaign = (campagnesData?.data || []).find(
    (c: any) => c.status === "OPEN",
  );

  // Filter consultations that have OFFERS_SELECTED status and need conventions
  const pendingConventions = (consultationsData?.data || []).filter(
    (consultation: any) => {
      const workflow =
        consultation.workflowId && typeof consultation.workflowId === "object"
          ? consultation.workflowId
          : null;
      return workflow?.status === "OFFERS_SELECTED";
    },
  );

  const columns = [
    {
      header: t("conventions.reference"),
      accessorKey: "reference",
      cell: ({ row }: any) => {
        return (
          <span className="font-semibold text-[#023F01]">
            {row.original.reference || "-"}
          </span>
        );
      },
    },
    {
      header: t("conventions.supplier"),
      accessorKey: "fournisseurId",
      cell: ({ row }: any) => {
        const fournisseur = row.original.fournisseurId;
        if (fournisseur && typeof fournisseur === "object") {
          return fournisseur.name || "-";
        }
        return "-";
      },
    },
    {
      header: t("conventions.amount"),
      accessorKey: "montantTotal",
      cell: ({ row }: any) => {
        const amount = row.original.montantTotal;
        return amount ? `${amount.toLocaleString()} MRU` : "-";
      },
    },
    {
      header: t("conventions.status"),
      accessorKey: "workflowId",
      cell: ({ row }: any) => {
        const workflow = row.original.workflowId;
        const status = workflow?.status || "CONVENTION_ADDED";
        const statusColors: Record<string, string> = {
          CONVENTION_ADDED: "bg-blue-100 text-blue-700",
          SENT_TO_CDD: "bg-yellow-100 text-yellow-700",
          CDD_APPROVED: "bg-green-100 text-green-700",
          CDD_REJECTED: "bg-red-100 text-red-700",
        };
        return (
          <Badge
            className={statusColors[status] || "bg-gray-100 text-gray-700"}
          >
            {t(`workflow.status.${status}`) || status}
          </Badge>
        );
      },
    },
    {
      header: t("conventions.createdAt"),
      accessorKey: "createdAt",
      cell: ({ row }: any) => {
        const date = row.original.createdAt;
        return date ? format(new Date(date), "dd/MM/yyyy") : "-";
      },
    },
    {
      header: t("actions.actions"),
      accessorKey: "actions",
      cell: ({ row }: any) => {
        return (
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                router.push(
                  `/approvisionnement/conventions/${row.original._id}`,
                )
              }
              className="text-[#2E7D32] hover:text-[#1B5E20] hover:bg-green-50"
            >
              <Eye className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                router.push(
                  `/approvisionnement/conventions/${row.original._id}/edit`,
                )
              }
              className="text-blue-600 hover:text-blue-800 hover:bg-blue-50"
            >
              <Pencil className="w-4 h-4" />
            </Button>
          </div>
        );
      },
    },
  ];

  const conventions = data?.data || data || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#023F01]">
            {t("conventions.title")}
          </h1>
          <p className="text-gray-500 text-sm">{t("conventions.subtitle")}</p>
        </div>
      </div>

      {/* Pending Conventions Section - Consultations with OFFERS_SELECTED */}
      {pendingConventions.length > 0 && (
        <div className="mb-6">
          {/* Title - outside the card */}
          <h2 className="text-primary font-semibold text-lg mb-3">
            {t("conventions.pendingConventions")}
          </h2>

          <div className="space-y-3">
            {pendingConventions.map((consultation: any) => {
              // Count unique fournisseurs from attributions
              const uniqueFournisseurs = new Set(
                (consultation.productAttributions || []).map((attr: any) => {
                  const fId =
                    typeof attr.fournisseurId === "object"
                      ? attr.fournisseurId._id
                      : attr.fournisseurId;
                  return fId;
                }),
              );

              return (
                <div
                  key={consultation._id}
                  className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden relative"
                >
                  {/* NEW Badge - Slanted ribbon */}
                  <div className="absolute -left-8 top-4 z-10">
                    <div className="bg-[#de5b5b] text-white text-xs font-bold px-10 py-1 -rotate-45 shadow-md">
                      NEW
                    </div>
                  </div>

                  {/* Content */}
                  <div className="pl-16 pr-6 py-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <p className="text-gray-600 text-sm">
                          <span className="text-gray-500">
                            {t("consultations.agriculturalCampaign")}
                          </span>
                          <span className="mx-2">:</span>
                          <span className="font-medium text-gray-800">
                            {openCampaign?.name || "N/A"}
                          </span>
                        </p>
                        <p className="text-gray-600 text-sm">
                          <span className="text-gray-500">
                            {t("conventions.selectedFournisseurs")}
                          </span>
                          <span className="mx-2">:</span>
                          <span className="font-medium text-gray-800">
                            {uniqueFournisseurs.size}
                          </span>
                        </p>
                      </div>

                      <button
                        onClick={() =>
                          router.push(
                            `/approvisionnement/consultations/${consultation._id}/conventions`,
                          )
                        }
                        className="bg-[#2E7D32] hover:bg-[#1B5E20] text-white px-6 py-2 rounded text-sm font-medium transition-colors"
                      >
                        {t("conventions.viewAndCreate")}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Existing Conventions Table */}
      <div className="overflow-x-auto">
        <Table
          columns={columns}
          data={Array.isArray(conventions) ? conventions : []}
          loading={isLoading || consultationsLoading}
          pageSizeOptions={[5, 10, 20, 50]}
          pagination={{
            page,
            pageSize,
            total: Array.isArray(conventions) ? conventions.length : 0,
            totalPages: Math.ceil(
              (Array.isArray(conventions) ? conventions.length : 0) / pageSize,
            ),
          }}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          isSearchable={false}
          containerClassName="min-h-0 rounded-lg shadow-sm border border-gray-100"
        />
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("conventions.title"),
})(Conventions);

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

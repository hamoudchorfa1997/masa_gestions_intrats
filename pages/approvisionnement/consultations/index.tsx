import { withAppLayout } from "@/components/layout/withAppLayout";
import { Table } from "@/components/tables";
import { Eye, Plus } from "lucide-react";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useState } from "react";

import {
  useConsultations,
  useDeleteConsultation,
} from "@/lib/api/hooks/useConsultations";
import { useBesoins } from "@/lib/api/hooks/useBesoin";
import { format } from "date-fns";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/router";
import { useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";

function Consultations() {
  const router = useRouter();
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [consultationToDelete, setConsultationToDelete] = useState<
    string | null
  >(null);

  const { data, isLoading } = useConsultations({
    page,
    limit: pageSize,
  });

  // Fetch launched campaigns (besoins with CAAM_SENT status)
  const { data: launchedCampaigns } = useBesoins({
    status: "CAAM_SENT",
    limit: 1,
  });

  const deleteMutation = useDeleteConsultation();

  const handleDeleteClick = (id: string) => {
    setConsultationToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (consultationToDelete) {
      try {
        await deleteMutation.mutateAsync(consultationToDelete);
        toast({
          title: "Succès",
          description: "Consultation supprimée avec succès",
        });
      } catch (error) {
        toast({
          title: "Erreur",
          description: "Erreur lors de la suppression",
          variant: "destructive",
        });
      }
    }
    setDeleteDialogOpen(false);
    setConsultationToDelete(null);
  };

  const columns = [
    {
      header: "Campagne Agricole",
      accessorKey: "besoinsId",
      cell: ({ row }: any) => {
        const besoin = row.original.besoinsId;
        if (besoin && typeof besoin === "object") {
          const campaign = besoin.campaignId;
          if (campaign && typeof campaign === "object") {
            return campaign.name || "-";
          }
        }
        return "-";
      },
    },
    {
      header: "Date de Lancement",
      accessorKey: "launchDateAt",
      cell: ({ row }: any) =>
        row.original.launchDateAt
          ? format(new Date(row.original.launchDateAt), "dd/MM/yyyy")
          : "-",
    },
    {
      header: "Date d'Ouverture",
      accessorKey: "submissionOpeningDateAt",
      cell: ({ row }: any) =>
        row.original.submissionOpeningDateAt
          ? format(new Date(row.original.submissionOpeningDateAt), "dd/MM/yyyy")
          : "-",
    },
    {
      header: "Statut",
      accessorKey: "status",
      cell: ({ row }: any) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            row.original.status === "CLOSED"
              ? "bg-green-100 text-green-800"
              : row.original.status === "CANCELLED"
                ? "bg-red-100 text-red-800"
                : "bg-yellow-100 text-yellow-800"
          }`}
        >
          {row.original.status}
        </span>
      ),
    },
    {
      header: "Actions",
      accessorKey: "actions",
      cell: ({ row }: any) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              router.push(
                `/approvisionnement/consultations/${row.original._id}`,
              )
            }
            className="bg-gray-100 hover:bg-gray-200 p-2 rounded-full text-gray-600 transition-colors"
            title="Voir"
          >
            <Eye className="w-4 h-4" />
          </button>
          {row.original.status === "OPEN" && (
            <button
              onClick={() =>
                router.push(
                  `/approvisionnement/consultations/${row.original._id}/add-offer`,
                )
              }
              className="bg-green-50 hover:bg-green-100 p-2 rounded-full text-green-600 transition-colors"
              title="Ajouter une offre"
            >
              <Plus className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => handleDeleteClick(row.original._id)}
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
    [data],
  );

  return (
    <div>
      {/* Campaign Banner - Nouvelle demande */}
      {launchedCampaigns?.data && launchedCampaigns.data.length > 0 && (
        <div className="mb-6">
          {/* Title - outside the card, matching layout color */}
          <h2 className="text-primary font-semibold text-lg mb-3">
            Nouvelle demande
          </h2>

          <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden relative">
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
                    <span className="text-gray-500">Campagne Agricole</span>
                    <span className="mx-2">:</span>
                    <span className="font-medium text-gray-800">
                      {launchedCampaigns.data[0].campaignId &&
                      typeof launchedCampaigns.data[0].campaignId === "object"
                        ? // @ts-ignore
                          launchedCampaigns.data[0].campaignId?.name
                        : "Campagne"}
                    </span>
                  </p>
                  <p className="text-gray-600 text-sm">
                    <span className="text-gray-500">Date de livraison</span>
                    <span className="mx-2">:</span>
                    <span className="font-medium text-gray-800">
                      {format(
                        new Date(launchedCampaigns.data[0].deliveryDeadlineAt),
                        "dd-MM-yyyy",
                      )}
                    </span>
                  </p>
                </div>

                <button
                  onClick={() =>
                    router.push(
                      `/approvisionnement/consultation-details/${
                        (launchedCampaigns.data[0] as any)._id
                      }`,
                    )
                  }
                  className="bg-[#2E7D32] hover:bg-[#1B5E20] text-white px-6 py-2 rounded text-sm font-medium transition-colors"
                >
                  Consulter
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="[&_*]:overflow-visible [&_.overflow-x-auto]:overflow-visible">
        <Table
          columns={columns}
          data={data?.data || []}
          loading={isLoading}
          pageSizeOptions={[5, 10, 20, 50]}
          pagination={paginationData}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          isSearchable={false}
          containerClassName="min-h-0 rounded-lg shadow-sm border border-gray-100 overflow-hidden"
        />
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer cette consultation ? Cette
              action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Annuler
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.consultations"),
})(Consultations);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

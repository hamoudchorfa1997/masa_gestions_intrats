import { withAppLayout } from "@/components/layout/withAppLayout";
import { Table } from "@/components/tables";
import { Eye, Edit } from "lucide-react";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import Image from "next/image";
import { useState, useMemo, use } from "react";
import {
  useLettresCredit,
  useDeleteLettreCredit,
} from "@/lib/api/hooks/useLettreCredit";
import { useBesoins } from "@/lib/api/hooks/useBesoin";
import { format } from "date-fns";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/router";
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
import { useTranslation } from "next-i18next";
import { useConsultations } from "@/lib/api/hooks/useConsultations";
import { CONSULTATION_STATUS, statusColorMap } from "@/constants/status";

function LettresCredit() {
  const { t } = useTranslation("common");
  const router = useRouter();

  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [lettreCreditToDelete, setLettreCreditToDelete] = useState<
    string | null
  >(null);

  const { data, isLoading } = useLettresCredit({
    page,
    limit: pageSize,
  });

  const {
    data: creditRequestedConsultations,
    isLoading: isLoadCreditReqConsults,
  } = useConsultations({
    status: CONSULTATION_STATUS.CREDIT_REQUESTED,
  });
  console.log("Credit requested consultations:", creditRequestedConsultations);
  const deleteMutation = useDeleteLettreCredit();
  const availableConsultations = useMemo(() => {
    if (!creditRequestedConsultations?.data || !data?.data) return [];

    // IDs des consultations déjà utilisées dans une lettre de crédit
    const usedConsultationIds = new Set(
      data.data.map((lc: any) => lc.consultationId?._id).filter(Boolean),
    );

    // On garde uniquement les consultations sans lettre de crédit
    return creditRequestedConsultations.data.filter(
      (consultation: any) => !usedConsultationIds.has(consultation._id),
    );
  }, [creditRequestedConsultations, data]);

  const handleDeleteClick = (id: string) => {
    setLettreCreditToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!lettreCreditToDelete) return;

    try {
      await deleteMutation.mutateAsync(lettreCreditToDelete);
      toast({
        title: t("common.success"),
        description: t("lettreCredit.delete_success"),
      });
    } catch {
      toast({
        title: t("common.error"),
        description: t("lettreCredit.delete_error"),
        variant: "destructive",
      });
    } finally {
      setDeleteDialogOpen(false);
      setLettreCreditToDelete(null);
    }
  };

  const columns = [
    {
      header: t("lettreCredit.campaign"),
      accessorKey: "consultationId",
      cell: ({ row }: any) => {
        const consultation = row.original.consultationId;
        const campaign = consultation?.besoinsId?.campaignId?.name ?? "-";
        return campaign;
      },
    },
    {
      header: t("lettreCredit.bank"),
      accessorKey: "bankName",
      cell: ({ row }: any) => row.original.bankName || "-",
    },
    {
      header: t("lettreCredit.openedAt"),
      accessorKey: "openedAt",
      cell: ({ row }: any) =>
        row.original.openedAt
          ? format(new Date(row.original.openedAt), "dd/MM/yyyy")
          : "-",
    },
    {
      header: t("lettreCredit.confirmedAt"),
      accessorKey: "confirmedAt",
      cell: ({ row }: any) =>
        row.original.confirmedAt
          ? format(new Date(row.original.confirmedAt), "dd/MM/yyyy")
          : "-",
    },
    {
      header: t("lettreCredit.cddValidation"),
      accessorKey: "isValidatedByCdd",
      cell: ({ row }: any) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            row.original.isValidatedByCdd
              ? "bg-green-100 text-green-800"
              : "bg-yellow-100 text-yellow-800"
          }`}
        >
          {row.original.isValidatedByCdd
            ? t("common.validated")
            : t("common.pending")}
        </span>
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
                `/approvisionnement/lettre-credit/${row.original._id}`,
              )
            }
            className="bg-gray-100 hover:bg-gray-200 p-2 rounded-full text-gray-600"
            title={t("actions.view")}
          >
            <Eye className="w-4 h-4" />
          </button>

          <button
            onClick={() =>
              router.push(
                `/approvisionnement/lettre-credit/${row.original._id}/edit`,
              )
            }
            className="bg-blue-50 hover:bg-blue-100 p-2 rounded-full text-blue-600"
            title={t("actions.edit")}
          >
            <Edit className="w-4 h-4" />
          </button>

          <button
            onClick={() => handleDeleteClick(row.original._id)}
            className="bg-red-50 hover:bg-red-100 p-2 rounded-full text-red-500"
            title={t("actions.delete")}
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
      {/* Nouvelle demande de lettre de crédit */}
      {!isLoadCreditReqConsults &&
        (availableConsultations.length > 0 ? (
          <div className="mb-6">
            <div className="bg-white rounded-lg shadow-sm border relative overflow-hidden">
              {/* Badge NEW */}
              <div className="absolute -left-8 top-4 z-10">
                <div className="bg-[#de5b5b] text-white text-xs font-bold px-10 py-1 -rotate-45">
                  {t("actions.new")}
                </div>
              </div>

              <div className="pl-16 pr-6 py-4 flex justify-between items-center">
                <div className="space-y-1">
                  <p className="text-sm text-gray-600">
                    {t("lettreCredit.selected_fournisseur")} :
                    <span className="ml-2 font-medium">
                      {typeof availableConsultations[0]
                        ?.selectedFournisseurId === "object"
                        ? (
                            availableConsultations[0]
                              ?.selectedFournisseurId as any
                          )?.name
                        : "-"}
                    </span>
                  </p>

                  <p className="text-sm text-gray-600">
                    {t("lettreCredit.consultation_launch_date")} :
                    <span className="ml-2 font-medium">
                      {availableConsultations[0]?.launchDateAt
                        ? format(
                            new Date(availableConsultations[0].launchDateAt),
                            "dd/MM/yyyy",
                          )
                        : "-"}
                    </span>
                  </p>

                  <p className="text-sm text-gray-600">
                    {t("lettreCredit.consultation_status")} :
                    {/* <span className="ml-2 font-medium ">
                    {creditRequestedConsultations?.data[0]?.status}
                  </span> */}
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        statusColorMap[
                          (creditRequestedConsultations?.data[0]?.status ??
                            CONSULTATION_STATUS.CREDIT_REQUESTED) as keyof typeof statusColorMap
                        ]
                      }`}
                    >
                      {t(
                        `consultation.status.${
                          creditRequestedConsultations?.data[0]?.status ??
                          CONSULTATION_STATUS.CREDIT_REQUESTED
                        }`,
                      )}
                    </span>
                  </p>
                </div>

                <Button
                  onClick={() =>
                    router.push(
                      `/approvisionnement/lettre-credit/add?consultationId=${availableConsultations[0]._id}`,
                    )
                  }
                >
                  {t("actions.add")}
                </Button>
              </div>
            </div>
          </div>
        ) : (
          //  État vide
          <div className="mb-6 bg-white rounded-lg border p-6 text-center text-gray-500">
            <Image
              src="/images/empty-result.png"
              alt="No data"
              width={100}
              height={100}
              className="mx-auto mb-4"
            />
            {t("lettreCredit.no_new_consultation")}
          </div>
        ))}

      <Table
        columns={columns}
        data={data?.data || []}
        loading={isLoading}
        pagination={paginationData}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        isSearchable={false}
      />

      {/* Delete dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("common.confirm_delete")}</DialogTitle>
            <DialogDescription>
              {t("lettreCredit.delete_confirm")}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              {t("actions.cancel")}
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              {t("actions.delete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.lettres_de_credit"),
})(LettresCredit);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

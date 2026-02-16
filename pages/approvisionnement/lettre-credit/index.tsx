import { withAppLayout } from "@/components/layout/withAppLayout";
import { Table } from "@/components/tables";
import { Eye, Edit2 } from "lucide-react";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import Image from "next/image";
import { useState, useMemo, useEffect } from "react";
import {
  useLettresCredit,
  useDeleteLettreCredit,
} from "@/lib/api/hooks/useLettreCredit";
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
import {
  CONSULTATION_STATUS,
  LETTER_OF_CREDIT_STATUS,
} from "@/constants/status";
import React from "react";
import { useDebounce } from "use-debounce";
import axios from "axios";

function LettresCredit() {
  const { t } = useTranslation("common");
  const router = useRouter();

  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 500);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [lettreCreditToDelete, setLettreCreditToDelete] = useState<
    string | null
  >(null);
  const [conventions, setConventions] = useState<any[]>([]);

  // Reset page when search changes
  React.useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const { data, isLoading } = useLettresCredit({
    page,
    limit: pageSize,
  });
  console.log("Lettres de crédit data:", data);

  const { data: sentToCddConsultations, isLoading: isLoadSentToCddConsults } =
    useConsultations({
      status: CONSULTATION_STATUS.SENT_TO_CDD,
    });

  // Fetch conventions for SENT_TO_CDD consultations
  useEffect(() => {
    if (!sentToCddConsultations?.data) return;

    const fetchConventions = async () => {
      try {
        const conventionPromises = sentToCddConsultations.data.map(
          (consultation: any) =>
            axios
              .get(`/api/conventions?consultationId=${consultation._id}`)
              .then((res) => res.data.data[0])
              .catch(() => null),
        );

        const fetchedConventions = await Promise.all(conventionPromises);
        setConventions(
          fetchedConventions.filter((c) => c !== null && c !== undefined),
        );
      } catch (error) {
        console.error("Error fetching conventions:", error);
      }
    };

    fetchConventions();
  }, [sentToCddConsultations]);

  const deleteMutation = useDeleteLettreCredit();

  const availableConventions = useMemo(() => {
    if (!conventions.length || !data?.data) return [];

    // IDs of conventions already used in a letter of credit
    const usedConventionIds = new Set(
      data.data.map((lc: any) => lc.conventionId?._id).filter(Boolean),
    );

    // Keep only conventions without a letter of credit
    return conventions.filter(
      (convention: any) => !usedConventionIds.has(convention._id),
    );
  }, [conventions, data]);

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

  const getStatusLabel = (status: string) => {
    const statusKey = status?.toLowerCase();
    return t(`lettreCredit.status.${statusKey}`);
  };

  // const getStatusColor = (status: string) => {
  //   const colors: Record<string, string> = {
  //     [LETTER_OF_CREDIT_STATUS.SENT_TO_CDD]: "bg-blue-100 text-blue-800",
  //     [LETTER_OF_CREDIT_STATUS.SENT_TO_MFP]: "bg-yellow-100 text-yellow-800",
  //     [LETTER_OF_CREDIT_STATUS.APPROVED_MF]: "bg-green-100 text-green-800",
  //     [LETTER_OF_CREDIT_STATUS.REJECTED_MF]: "bg-red-100 text-red-800",
  //     [LETTER_OF_CREDIT_STATUS.LC_SENT_TO_BCM]: "bg-purple-100 text-purple-800",
  //     [LETTER_OF_CREDIT_STATUS.LC_CONFIRMED]: "bg-indigo-100 text-indigo-800",
  //     [LETTER_OF_CREDIT_STATUS.CHARGED]: "bg-cyan-100 text-cyan-800",
  //     [LETTER_OF_CREDIT_STATUS.READY_FOR_RECEPTION]:
  //       "bg-emerald-100 text-emerald-800",
  //   };
  //   return colors[status] || "bg-gray-100 text-gray-800";
  // };

  const columns = [
    {
      header: t("lettreCredit.lcReference"),
      accessorKey: "lcReference",
      cell: ({ row }: any) => row.original.lcReference || "-",
    },
    {
      header: t("lettreCredit.campaign"),
      accessorKey: "conventionId",
      cell: ({ row }: any) => {
        const convention = row.original.conventionId;
        const consultation = convention?.consultationId;
        const campaign = consultation?.besoinsId?.campaignId?.name ?? "-";
        return campaign;
      },
    },
    {
      header: t("lettreCredit.fournisseur"),
      accessorKey: "fournisseur",
      cell: ({ row }: any) => {
        const convention = row.original.conventionId;
        return convention?.fournisseurId?.name || "-";
      },
    },
    {
      header: t("lettreCredit.bank"),
      accessorKey: "banqueEmetrice",
      cell: ({ row }: any) => row.original.banqueEmetrice || "-",
    },
    {
      header: t("lettreCredit.amount"),
      accessorKey: "amount",
      cell: ({ row }: any) =>
        row.original.amount
          ? `${row.original.amount.toLocaleString()} MRU`
          : "-",
    },
    {
      header: t("lettreCredit.statut"),
      accessorKey: "workflowStatus",
      cell: ({ row }: any) => (
        <span
          className="px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap "
          //   ${getStatusColor(
          //   row.original.currentStatus,
          // )}`}
        >
          {getStatusLabel(row.original.workflowStatus)}
        </span>
      ),
    },
    {
      header: t("actions.actions"),
      accessorKey: "actions",
      cell: ({ row }: any) => {
        const isTerminalStatus = [
          LETTER_OF_CREDIT_STATUS.REJECTED_MF,
          LETTER_OF_CREDIT_STATUS.READY_FOR_RECEPTION,
        ].includes(row.original.currentStatus);

        return (
          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                router.push(
                  `/approvisionnement/lettre-credit/${row.original._id}`,
                )
              }
              className="bg-gray-100 hover:bg-gray-200 p-2 rounded-full text-gray-600 transition-colors"
              title={t("actions.view")}
            >
              <Eye className="w-4 h-4" />
            </button>

            <button
              disabled={isTerminalStatus}
              onClick={() =>
                router.push(
                  `/approvisionnement/lettre-credit/${row.original._id}/edit`,
                )
              }
              className={`p-2 rounded-full transition-colors ${
                isTerminalStatus
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-blue-50 hover:bg-blue-100 text-blue-600"
              }`}
              title={
                isTerminalStatus
                  ? t("lettreCredit.edit_disabled")
                  : t("actions.edit")
              }
            >
              <Edit2 className="w-4 h-4" />
            </button>

            <button
              onClick={() => handleDeleteClick(row.original._id)}
              className="bg-red-50 hover:bg-red-100 p-2 rounded-full text-red-500 transition-colors"
              title={t("actions.delete")}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        );
      },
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
      {/* New letter of credit request */}
      {!isLoadSentToCddConsults &&
        (availableConventions.length > 0 ? (
          <div className="mb-6">
            <div className="bg-white rounded-lg shadow-sm border relative overflow-hidden">
              {/* NEW Badge */}
              <div className="absolute -left-8 top-4 z-10">
                <div className="bg-[#de5b5b] text-white text-xs font-bold px-10 py-1 -rotate-45">
                  {t("actions.new")}
                </div>
              </div>

              <div className="pl-16 pr-6 py-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                  <p className="text-sm text-gray-600">
                    {t("lettreCredit.reference")} :
                    <span className="ml-2 font-medium">
                      {availableConventions[0]?.reference || "-"}
                    </span>
                  </p>

                  <p className="text-sm text-gray-600">
                    {t("lettreCredit.fournisseur")} :
                    <span className="ml-2 font-medium">
                      {typeof availableConventions[0]?.fournisseurId ===
                      "object"
                        ? (availableConventions[0]?.fournisseurId as any)?.name
                        : "-"}
                    </span>
                  </p>

                  <p className="text-sm text-gray-600">
                    {t("lettreCredit.amount")} :
                    <span className="ml-2 font-medium">
                      {availableConventions[0]?.montantTotal
                        ? `${availableConventions[0].montantTotal.toLocaleString()} MRU`
                        : "-"}
                    </span>
                  </p>

                  <p className="text-sm text-gray-600">
                    {t("lettreCredit.consultation_status")} :
                    <span className="ml-2 px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {t(
                        `consultation.status.${CONSULTATION_STATUS.SENT_TO_CDD}`,
                      )}
                    </span>
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() =>
                      router.push(
                        `/approvisionnement/conventions/${availableConventions[0]._id}`,
                      )
                    }
                  >
                    {t("actions.view")}
                  </Button>
                  <Button
                    onClick={() =>
                      router.push(
                        `/approvisionnement/lettre-credit/add?conventionId=${availableConventions[0]._id}`,
                      )
                    }
                  >
                    {t("actions.add")}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          //  Empty state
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
        pageSizeOptions={[5, 10, 20, 50]}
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

//     {
//       header: t("lettreCredit.bank"),
//       accessorKey: "bankName",
//       cell: ({ row }: any) => row.original.bankName || "-",
//     },
//     {
//       header: t("lettreCredit.openedAt"),
//       accessorKey: "openedAt",
//       cell: ({ row }: any) =>
//         row.original.openedAt
//           ? format(new Date(row.original.openedAt), "dd/MM/yyyy")
//           : "-",
//     },
//     {
//       header: t("lettreCredit.confirmedAt"),
//       accessorKey: "confirmedAt",
//       cell: ({ row }: any) =>
//         row.original.confirmedAt
//           ? format(new Date(row.original.confirmedAt), "dd/MM/yyyy")
//           : "-",
//     },
//     {
//       header: t("lettreCredit.cddValidation"),
//       accessorKey: "isValidatedByCdd",
//       cell: ({ row }: any) => (
//         <span
//           className={`px-2 py-1 rounded-full text-xs font-medium ${
//             row.original.isValidatedByCdd
//               ? "bg-green-100 text-green-800"
//               : "bg-yellow-100 text-yellow-800"
//           }`}
//         >
//           {row.original.isValidatedByCdd
//             ? t("common.validated")
//             : t("common.pending")}
//         </span>
//       ),
//     },
//     {
//       header: t("actions.actions"),
//       accessorKey: "actions",
//       cell: ({ row }: any) => (
//         <div className="flex items-center gap-2">
//           <button
//             onClick={() =>
//               router.push(
//                 `/approvisionnement/lettre-credit/${row.original._id}`,
//               )
//             }
//             className="bg-gray-100 hover:bg-gray-200 p-2 rounded-full text-gray-600"
//             title={t("actions.view")}
//           >
//             <Eye className="w-4 h-4" />
//           </button>

//           <button
//             onClick={() =>
//               router.push(
//                 `/approvisionnement/lettre-credit/${row.original._id}/edit`,
//               )
//             }
//             className="bg-blue-50 hover:bg-blue-100 p-2 rounded-full text-blue-600"
//             title={t("actions.edit")}
//           >
//             <Edit className="w-4 h-4" />
//           </button>

//           <button
//             onClick={() => handleDeleteClick(row.original._id)}
//             className="bg-red-50 hover:bg-red-100 p-2 rounded-full text-red-500"
//             title={t("actions.delete")}
//           >
//             <Trash2 className="w-4 h-4" />
//           </button>
//         </div>
//       ),
//     },
//   ];

//   const paginationData = useMemo(
//     () => ({
//       page: data?.pagination.page || 1,
//       pageSize: data?.pagination.limit || 10,
//       total: data?.pagination.total || 0,
//       totalPages: data?.pagination.totalPages || 0,
//     }),
//     [data],
//   );

//   return (
//     <div>
//       {/* Nouvelle demande de lettre de crédit */}
//       {!isLoadCreditReqConsults &&
//         (availableConsultations.length > 0 ? (
//           <div className="mb-6">
//             <div className="bg-white rounded-lg shadow-sm border relative overflow-hidden">
//               {/* Badge NEW */}
//               <div className="absolute -left-8 top-4 z-10">
//                 <div className="bg-[#de5b5b] text-white text-xs font-bold px-10 py-1 -rotate-45">
//                   {t("actions.new")}
//                 </div>
//               </div>

//               <div className="pl-16 pr-6 py-4 flex justify-between items-center">
//                 <div className="space-y-1">
//                   <p className="text-sm text-gray-600">
//                     {t("lettreCredit.selected_fournisseur")} :
//                     <span className="ml-2 font-medium">
//                       {typeof availableConsultations[0]
//                         ?.selectedFournisseurId === "object"
//                         ? (
//                             availableConsultations[0]
//                               ?.selectedFournisseurId as any
//                           )?.name
//                         : "-"}
//                     </span>
//                   </p>

//                   <p className="text-sm text-gray-600">
//                     {t("lettreCredit.consultation_launch_date")} :
//                     <span className="ml-2 font-medium">
//                       {availableConsultations[0]?.launchDateAt
//                         ? format(
//                             new Date(availableConsultations[0].launchDateAt),
//                             "dd/MM/yyyy",
//                           )
//                         : "-"}
//                     </span>
//                   </p>

//                   <p className="text-sm text-gray-600">
//                     {t("lettreCredit.consultation_status")} :
//                     {/* <span className="ml-2 font-medium ">
//                     {creditRequestedConsultations?.data[0]?.status}
//                   </span> */}
//                     <span
//                       className={`px-2 py-1 rounded-full text-xs font-medium ${
//                         statusColorMap[
//                           (creditRequestedConsultations?.data[0]?.status ??
//                             CONSULTATION_STATUS.CREDIT_REQUESTED) as keyof typeof statusColorMap
//                         ]
//                       }`}
//                     >
//                       {t(
//                         `consultation.status.${
//                           creditRequestedConsultations?.data[0]?.status ??
//                           CONSULTATION_STATUS.CREDIT_REQUESTED
//                         }`,
//                       )}
//                     </span>
//                   </p>
//                 </div>

//                 <Button
//                   onClick={() =>
//                     router.push(
//                       `/approvisionnement/lettre-credit/add?consultationId=${availableConsultations[0]._id}`,
//                     )
//                   }
//                 >
//                   {t("actions.add")}
//                 </Button>
//               </div>
//             </div>
//           </div>
//         ) : (
//           //  État vide
//           <div className="mb-6 bg-white rounded-lg border p-6 text-center text-gray-500">
//             <Image
//               src="/images/empty-result.png"
//               alt="No data"
//               width={100}
//               height={100}
//               className="mx-auto mb-4"
//             />
//             {t("lettreCredit.no_new_consultation")}
//           </div>
//         ))}

//       <Table
//         columns={columns}
//         data={data?.data || []}
//         loading={isLoading}
//         pagination={paginationData}
//         onPageChange={setPage}
//         onPageSizeChange={setPageSize}
//         isSearchable={false}
//       />

//       {/* Delete dialog */}
//       <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
//         <DialogContent>
//           <DialogHeader>
//             <DialogTitle>{t("common.confirm_delete")}</DialogTitle>
//             <DialogDescription>
//               {t("lettreCredit.delete_confirm")}
//             </DialogDescription>
//           </DialogHeader>
//           <DialogFooter>
//             <Button
//               variant="outline"
//               onClick={() => setDeleteDialogOpen(false)}
//             >
//               {t("actions.cancel")}
//             </Button>
//             <Button variant="destructive" onClick={handleConfirmDelete}>
//               {t("actions.delete")}
//             </Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>
//     </div>
//   );
// }

// export default withAppLayout({
//   headerTitle: (t) => t("navigation.lettres_de_credit"),
// })(LettresCredit);

// export async function getStaticProps({ locale }: GetStaticPropsContext) {
//   return {
//     props: {
//       ...(await serverSideTranslations(locale ?? "fr", ["common"])),
//     },
//   };
// }

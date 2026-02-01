// import { withAppLayout } from "@/components/layout/withAppLayout";
// import { Table } from "@/components/tables";
// import { Eye, Edit } from "lucide-react";
// import { GetStaticPropsContext } from "next";
// import { serverSideTranslations } from "next-i18next/serverSideTranslations";
// import { useState, useMemo, use } from "react";
// import {
//   useLettresCredit,
//   useDeleteLettreCredit,
// } from "@/lib/api/hooks/useLettreCredit";
// import { useBesoins } from "@/lib/api/hooks/useBesoin";
// import { format } from "date-fns";
// import { Trash2 } from "lucide-react";
// import { useRouter } from "next/router";
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
// } from "@/components/ui/dialog";
// import { Button } from "@/components/ui/button";
// import { toast } from "@/hooks/use-toast";
// import { useTranslation } from "next-i18next";
// import { useConsultations } from "@/lib/api/hooks/useConsultations";
// import { CONSULTATION_STATUS, statusColorMap } from "@/constants/status";
// import Link from "next/link";

// function Receptions() {
//   const { t } = useTranslation("common");
//   const router = useRouter();

//   const [pageSize, setPageSize] = useState(10);
//   const [page, setPage] = useState(1);
//   const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
//   const [lettreCreditToDelete, setLettreCreditToDelete] = useState<
//     string | null
//   >(null);

//   const { data, isLoading } = useLettresCredit({
//     page,
//     limit: pageSize,
//   });
//   console.log("Lettres de crédit:", data);
//   //   const {
//   //     data: creditRequestedConsultations,
//   //     isLoading: isLoadCreditReqConsults,
//   //   } = useConsultations({
//   //     status: CONSULTATION_STATUS.CREDIT_REQUESTED,
//   //   });

//   const {
//     data: lettreCreditToReceive,
//     isLoading: isLoadLettreCreditToReceive,
//   } = useLettresCredit({
//     isReceived: false,
//   });

//   const deleteMutation = useDeleteLettreCredit();

//   const handleDeleteClick = (id: string) => {
//     setLettreCreditToDelete(id);
//     setDeleteDialogOpen(true);
//   };

//   const handleConfirmDelete = async () => {
//     if (!lettreCreditToDelete) return;

//     try {
//       await deleteMutation.mutateAsync(lettreCreditToDelete);
//       toast({
//         title: t("common.success"),
//         description: t("letterCredit.delete_success"),
//       });
//     } catch {
//       toast({
//         title: t("common.error"),
//         description: t("letterCredit.delete_error"),
//         variant: "destructive",
//       });
//     } finally {
//       setDeleteDialogOpen(false);
//       setLettreCreditToDelete(null);
//     }
//   };

//   const columns = [
//     {
//       header: t("campaign.agricole"),
//       accessorKey: "campaign",
//       cell: ({ row }: any) =>
//         row.original.letterOfCreditId?.consultationId?.besoinsId?.campaignId
//           ?.name ?? "-",
//     },

//     {
//       header: t("letterCredit.bank"),
//       accessorKey: "bankName",
//       cell: ({ row }: any) => row.original.bankName || "-",
//     },
//     {
//       header: t("letterCredit.openedAt"),
//       accessorKey: "openedAt",
//       cell: ({ row }: any) =>
//         row.original.openedAt
//           ? format(new Date(row.original.openedAt), "dd/MM/yyyy")
//           : "-",
//     },
//     {
//       header: t("letterCredit.confirmedAt"),
//       accessorKey: "confirmedAt",
//       cell: ({ row }: any) =>
//         row.original.confirmedAt
//           ? format(new Date(row.original.confirmedAt), "dd/MM/yyyy")
//           : "-",
//     },
//     {
//       header: t("letterCredit.cddValidation"),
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
//       {/* {!isLoadCreditReqConsults && */}
//       {(lettreCreditToReceive?.data?.length ?? 0) > 0 && (
//         <div className="mb-6 bg-red-500">
//           <div className="bg-white rounded-lg shadow-sm border relative overflow-hidden">
//             {/* Badge NEW */}
//             <div className="absolute -left-8 top-4 z-10">
//               <div className="bg-[#de5b5b] text-white text-xs font-bold px-10 py-1 -rotate-45">
//                 {t("actions.new")}
//               </div>
//             </div>

//             <div className="pl-16 pr-6 py-4 flex justify-between items-center">
//               <div className="space-y-1">
//                 <p className="text-sm text-gray-600">
//                   {t("letterCredit.consultation_launch_date")} :
//                   <span className="ml-2 font-medium">
//                     {lettreCreditToReceive?.data[0]?.openedAt
//                       ? format(
//                           new Date(lettreCreditToReceive.data[0].openedAt),
//                           "dd/MM/yyyy",
//                         )
//                       : "-"}
//                   </span>
//                 </p>

//                 <p className="text-sm text-gray-600">
//                   {t("letterCredit.bank")} :
//                   {lettreCreditToReceive?.data[0]?.bankName || "-"}
//                 </p>
//               </div>

//               <Link
//                 href={`/approvisionnement/receptions/add?letterOfCreditId=${lettreCreditToReceive?.data[0]._id}`}
//               >
//                 <Button>{t("actions.add")}</Button>
//               </Link>
//             </div>
//           </div>
//         </div>
//       )}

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
//               {t("letterCredit.delete_confirm")}
//             </DialogDescription>
//           </DialogHeader>
//           <DialogFooter>
//             <Button
//               variant="outline"
//               onClick={() => setDeleteDialogOpen(false)}
//             >
//               {t("common.cancel")}
//             </Button>
//             <Button variant="destructive" onClick={handleConfirmDelete}>
//               {t("common.delete")}
//             </Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>
//     </div>
//   );
// }

// export default withAppLayout({
//   headerTitle: (t) => t("navigation.receptions"),
// })(Receptions);

// export async function getStaticProps({ locale }: GetStaticPropsContext) {
//   return {
//     props: {
//       ...(await serverSideTranslations(locale ?? "fr", ["common"])),
//     },
//   };
// }
import { withAppLayout } from "@/components/layout/withAppLayout";
import { Table } from "@/components/tables";
import { Eye, Edit, Trash2 } from "lucide-react";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useMemo, useState } from "react";
import { useRouter } from "next/router";
import { useTranslation } from "next-i18next";
import { format } from "date-fns";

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

import {
  useReceptions,
  useDeleteReception,
} from "@/lib/api/hooks/useReception";
import Link from "next/link";
import { useLettresCredit } from "@/lib/api/hooks/useLettreCredit";

function Receptions() {
  const { t } = useTranslation("common");
  const router = useRouter();

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [receptionToDelete, setReceptionToDelete] = useState<string | null>(
    null,
  );

  // 🔹 DATA
  const { data, isLoading } = useReceptions({
    page,
    limit: pageSize,
  });

  const {
    data: lettreCreditToReceive,
    isLoading: isLoadLettreCreditToReceive,
  } = useLettresCredit({
    isReceived: false,
  });

  const deleteMutation = useDeleteReception();

  // 🔹 DELETE HANDLERS
  const handleDeleteClick = (id: string) => {
    setReceptionToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!receptionToDelete) return;

    try {
      await deleteMutation.mutateAsync(receptionToDelete);
      toast({
        title: t("common.success"),
        description: t("reception.delete_success"),
      });
    } catch {
      toast({
        title: t("common.error"),
        description: t("reception.delete_error"),
        variant: "destructive",
      });
    } finally {
      setDeleteDialogOpen(false);
      setReceptionToDelete(null);
    }
  };

  // 🔹 TABLE COLUMNS
  const columns = [
    {
      header: t("letterCredit.campaign"),
      accessorKey: "campaign",
      cell: ({ row }: any) => row.original.campaign?.name ?? "-",
    },
    {
      header: t("letterCredit.bank"),
      accessorKey: "bankName",
      cell: ({ row }: any) => row.original.letterOfCredit?.bankName ?? "-",
    },
    {
      header: t("common.reception.receivedAt"),
      accessorKey: "receivedAt",
      cell: ({ row }: any) =>
        row.original.receivedAt
          ? format(new Date(row.original.receivedAt), "dd/MM/yyyy")
          : "-",
    },
    {
      header: t("actions.actions"),
      accessorKey: "actions",
      cell: ({ row }: any) => (
        <div className="flex items-center gap-2">
          <Link
            href={`/approvisionnement/receptions/${row.original._id}`}
            className="bg-gray-100 hover:bg-gray-200 p-2 rounded-full text-gray-600"
            title={t("actions.view")}
          >
            <Eye className="w-4 h-4" />
          </Link>
        </div>
      ),
    },
  ];

  // 🔹 PAGINATION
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
      {(lettreCreditToReceive?.data?.length ?? 0) > 0 && (
        <div className="mb-6 bg-red-500">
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
                  {t("letterCredit.consultation_launch_date")} :
                  <span className="ml-2 font-medium">
                    {lettreCreditToReceive?.data[0]?.openedAt
                      ? format(
                          new Date(lettreCreditToReceive.data[0].openedAt),
                          "dd/MM/yyyy",
                        )
                      : "-"}
                  </span>
                </p>

                <p className="text-sm text-gray-600">
                  {t("letterCredit.bank")} :
                  {lettreCreditToReceive?.data[0]?.bankName || "-"}
                </p>
              </div>

              <Link
                href={`/approvisionnement/receptions/add?letterOfCreditId=${lettreCreditToReceive?.data[0]._id}`}
              >
                <Button>{t("actions.add")}</Button>
              </Link>
            </div>
          </div>
        </div>
      )}
      {/* TABLE */}
      <Table
        columns={columns}
        data={data?.data || []}
        loading={isLoading}
        pagination={paginationData}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        isSearchable={false}
      />

      {/* DELETE DIALOG */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("common.confirm_delete")}</DialogTitle>
            <DialogDescription>
              {t("reception.delete_confirm")}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              {t("common.cancel")}
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              {t("common.delete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.receptions"),
})(Receptions);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

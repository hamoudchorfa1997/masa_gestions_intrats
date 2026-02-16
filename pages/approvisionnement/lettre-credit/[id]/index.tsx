import { withAppLayout } from "@/components/layout/withAppLayout";
import {
  useLettreCredit,
  useChangeLettreCreditStatus,
} from "@/lib/api/hooks/useLettreCredit";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import { format } from "date-fns";
import {
  ArrowLeft,
  Calendar,
  Building2,
  FileText,
  Package,
  AlertCircle,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FilePreview } from "@/components/common/FilePreview";
import { useTranslation } from "next-i18next";
import Loader from "@/components/layout/Loader";
import { getAvailableActions } from "@/lib/lettre-credit-workflow";
import { useSession } from "next-auth/react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import {
  LETTER_OF_CREDIT_STATUS,
  LetterOfCreditStatus,
} from "@/constants/status";
import { LCTimeline } from "@/components/lettre-credit/LCTimeline";

function LettreCreditDetails() {
  const router = useRouter();
  const { id } = router.query;
  const { t } = useTranslation("common");
  const { data: session } = useSession();
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [statusNotes, setStatusNotes] = useState("");

  const { data: lettreCredit, isLoading } = useLettreCredit(id as string);
  const changeStatusMutation = useChangeLettreCreditStatus();

  if (isLoading) {
    return <Loader />;
  }

  if (!lettreCredit) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p>{t("lettreCredit.notFound")}</p>
        <Button
          onClick={() => router.push("/approvisionnement/lettre-credit")}
          className="mt-4"
        >
          {t("lettreCredit.goBack")}
        </Button>
      </div>
    );
  }

  const convention =
    lettreCredit.conventionId && typeof lettreCredit.conventionId === "object"
      ? (lettreCredit.conventionId as any)
      : null;

  const consultation =
    convention?.consultationId && typeof convention.consultationId === "object"
      ? (convention.consultationId as any)
      : null;

  const besoin =
    consultation?.besoinsId && typeof consultation.besoinsId === "object"
      ? (consultation.besoinsId as any)
      : null;

  const campaign =
    besoin?.campaignId && typeof besoin.campaignId === "object"
      ? (besoin.campaignId as any)
      : null;

  const userPermissions = (session?.user as any)?.permissions || [];
  const availableActions = getAvailableActions(
    lettreCredit.currentStatus,
    userPermissions,
  );

  const getStatusLabel = (status: string) => {
    const statusKey = status?.toLowerCase();
    return t(`lettreCredit.status.${statusKey}`);
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      [LETTER_OF_CREDIT_STATUS.INITIAL]: "bg-blue-100 text-blue-800",
      [LETTER_OF_CREDIT_STATUS.SENT_TO_MFP]: "bg-yellow-100 text-yellow-800",
      [LETTER_OF_CREDIT_STATUS.APPROVED_MF]: "bg-green-100 text-green-800",
      [LETTER_OF_CREDIT_STATUS.REJECTED_MF]: "bg-red-100 text-red-800",
      [LETTER_OF_CREDIT_STATUS.LC_SENT_TO_BCM]: "bg-purple-100 text-purple-800",
      [LETTER_OF_CREDIT_STATUS.LC_CONFIRMED]: "bg-indigo-100 text-indigo-800",
      [LETTER_OF_CREDIT_STATUS.CHARGED]: "bg-cyan-100 text-cyan-800",
      [LETTER_OF_CREDIT_STATUS.READY_FOR_RECEPTION]:
        "bg-emerald-100 text-emerald-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const handleStatusChange = async () => {
    if (!selectedStatus) return;

    try {
      await changeStatusMutation.mutateAsync({
        id: lettreCredit._id.toString(),
        newStatus: selectedStatus,
        notes: statusNotes,
      });
      toast({
        title: t("common.success"),
        description: t("lettreCredit.status_changed_success"),
      });
      setStatusDialogOpen(false);
      setSelectedStatus(null);
      setStatusNotes("");
    } catch (error: any) {
      toast({
        title: t("common.error"),
        description:
          error.response?.data?.message ||
          t("lettreCredit.status_change_error"),
        variant: "destructive",
      });
    }
  };

  const openStatusDialog = (status: string) => {
    setSelectedStatus(status);
    setStatusDialogOpen(true);
  };

  const isTerminalStatus = (
    [
      LETTER_OF_CREDIT_STATUS.REJECTED_MF,
      LETTER_OF_CREDIT_STATUS.READY_FOR_RECEPTION,
    ] as LetterOfCreditStatus[]
  ).includes(lettreCredit.currentStatus);

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <Button
          variant="outline"
          onClick={() => router.push("/approvisionnement/lettre-credit")}
          className="flex items-center gap-2 w-fit"
        >
          <ArrowLeft className="w-4 h-4" />
          {t("common.back")}
        </Button>
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
              lettreCredit.currentStatus,
            )}`}
          >
            {getStatusLabel(lettreCredit.currentStatus)}
          </span>
          {!isTerminalStatus && (
            <Button
              onClick={() =>
                router.push(
                  `/approvisionnement/lettre-credit/${lettreCredit._id}/edit`,
                )
              }
              className="bg-[#2E7D32] hover:bg-[#1B5E20]"
            >
              {t("common.edit")}
            </Button>
          )}
        </div>
      </div>

      {/* Status Actions */}
      {availableActions.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-blue-600" />
            {t("lettreCredit.available_actions")}
          </h3>
          <div className="flex flex-wrap gap-3">
            {availableActions.map((action) => (
              <Button
                key={action.status}
                onClick={() => openStatusDialog(action.status)}
                disabled={!action.allowed}
                variant={action.allowed ? "default" : "outline"}
                className={
                  action.allowed
                    ? "bg-blue-600 hover:bg-blue-700"
                    : "cursor-not-allowed"
                }
              >
                {getStatusLabel(action.status)}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Main Info Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] px-6 py-4">
          <h2 className="text-xl font-bold text-white">
            {t("lettreCredit.details")}
          </h2>
          <p className="text-gray-100 text-sm mt-1">
            {t("lettreCredit.lcReference")}: {lettreCredit.lcReference}
          </p>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Campaign Info */}
          {campaign && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-gray-600">
                <Calendar className="w-4 h-4" />
                <span className="font-medium">
                  {t("lettreCredit.campaign")}
                </span>
              </div>
              <p className="text-gray-900 font-semibold pl-6">
                {campaign.name || "-"}
              </p>
            </div>
          )}

          {/* Bank Info */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-gray-600">
              <Building2 className="w-4 h-4" />
              <span className="font-medium">{t("lettreCredit.bank")}</span>
            </div>
            <p className="text-gray-900 font-semibold pl-6">
              {lettreCredit.banqueEmetrice || "-"}
            </p>
          </div>

          {/* Amount */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-gray-600">
              <FileText className="w-4 h-4" />
              <span className="font-medium">{t("lettreCredit.amount")}</span>
            </div>
            <p className="text-gray-900 font-semibold pl-6">
              {lettreCredit.amount
                ? `${lettreCredit.amount.toLocaleString()} MRU`
                : "-"}
              {lettreCredit.tolerancePercent && (
                <span className="text-sm text-gray-500 ml-2">
                  (±{lettreCredit.tolerancePercent}%)
                </span>
              )}
            </p>
          </div>

          {/* Validated Date */}
          {lettreCredit.validatedAt && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-gray-600">
                <CheckCircle2 className="w-4 h-4" />
                <span className="font-medium">
                  {t("lettreCredit.validatedAt")}
                </span>
              </div>
              <p className="text-gray-900 font-semibold pl-6">
                {format(new Date(lettreCredit.validatedAt), "dd/MM/yyyy")}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Deadlines */}
      {lettreCredit.deadlines && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5" />
            {t("lettreCredit.deadlines")}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <p className="text-sm text-gray-600">
                {t("lettreCredit.loadingDeadline")}
              </p>
              <p className="font-medium">
                {lettreCredit.deadlines.loadingDeadline
                  ? format(
                      new Date(lettreCredit.deadlines.loadingDeadline),
                      "dd/MM/yyyy",
                    )
                  : "-"}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-gray-600">
                {t("lettreCredit.deliveryDeadline")}
              </p>
              <p className="font-medium">
                {lettreCredit.deadlines.deliveryDeadline
                  ? format(
                      new Date(lettreCredit.deadlines.deliveryDeadline),
                      "dd/MM/yyyy",
                    )
                  : "-"}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-gray-600">
                {t("lettreCredit.blPresentationDeadline")}
              </p>
              <p className="font-medium">
                {lettreCredit.deadlines.blPresentationDeadline
                  ? format(
                      new Date(lettreCredit.deadlines.blPresentationDeadline),
                      "dd/MM/yyyy",
                    )
                  : "-"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Charged Quantities */}
      {lettreCredit.chargedQuantity &&
        lettreCredit.chargedQuantity.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Package className="w-5 h-5" />
              {t("lettreCredit.chargedQuantity")}
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">
                      {t("lettreCredit.product")}
                    </th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">
                      {t("lettreCredit.quantity")}
                    </th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">
                      {t("lettreCredit.unitPrice")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {lettreCredit.chargedQuantity.map(
                    (item: any, index: number) => (
                      <tr key={index}>
                        <td className="px-4 py-3">
                          {item.productId?.nameFr ||
                            item.productId?.name ||
                            "-"}
                        </td>
                        <td className="px-4 py-3">{item.quantity || "-"}</td>
                        <td className="px-4 py-3">
                          {item.unitPrice
                            ? `${item.unitPrice.toLocaleString()} MRU`
                            : "-"}
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      {/* Timeline */}
      <LCTimeline
        currentStatus={lettreCredit.currentStatus}
        statusHistory={
          lettreCredit.statusHistory?.map((item: any) => ({
            status: item.status,
            changedAt: new Date(item.changedAt),
            changedBy:
              item.changedBy &&
              typeof item.changedBy === "object" &&
              "name" in item.changedBy
                ? { name: item.changedBy.name }
                : undefined,
            notes: item.notes,
          })) || []
        }
      />

      {/* Documents */}
      {lettreCredit.documents && lettreCredit.documents.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold mb-4">
            {t("lettreCredit.documents")}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {lettreCredit.documents.map((doc: string, index: number) => (
              <FilePreview key={index} fileUrl={doc} />
            ))}
          </div>
        </div>
      )}

      {/* Status Change Dialog */}
      <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("lettreCredit.change_status")}</DialogTitle>
            <DialogDescription>
              {t("lettreCredit.change_status_description", {
                status: selectedStatus ? getStatusLabel(selectedStatus) : "",
              })}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                {t("lettreCredit.notes")} ({t("common.optional")})
              </label>
              <Textarea
                value={statusNotes}
                onChange={(e) => setStatusNotes(e.target.value)}
                placeholder={t("lettreCredit.notes_placeholder")}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setStatusDialogOpen(false);
                setSelectedStatus(null);
                setStatusNotes("");
              }}
            >
              {t("actions.cancel")}
            </Button>
            <Button
              onClick={handleStatusChange}
              disabled={changeStatusMutation.isPending}
            >
              {changeStatusMutation.isPending
                ? t("common.loading")
                : t("common.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("lettreCredit.details"),
})(LettreCreditDetails);

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

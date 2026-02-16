import { withAppLayout } from "@/components/layout/withAppLayout";
import { useRouter } from "next/router";
import { useTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { GetServerSidePropsContext } from "next";
import { useEffect, useState } from "react";
import axios from "axios";
import { format } from "date-fns";
import {
  Building2,
  Calendar,
  FileText,
  Package,
  ArrowLeft,
  Send,
  CheckCircle2,
  Clock,
  User,
  Info,
  BadgeDollarSign,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import Loader from "@/components/layout/Loader";
import { FilePreview } from "@/components/common/FilePreview";
import { useLettresCredit } from "@/lib/api/hooks/useLettreCredit";
import { LETTER_OF_CREDIT_STATUS } from "@/constants/status";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/Separator";

function ConventionDetails() {
  const { t } = useTranslation("common");
  const router = useRouter();
  const { id } = router.query;

  const [convention, setConvention] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const { data: lettresCredit } = useLettresCredit({ page: 1, limit: 100 });

  const existingLC = lettresCredit?.data?.find(
    (lc: any) => lc.conventionId?._id === id,
  );

  const canCreateLC =
    existingLC &&
    existingLC.currentStatus === LETTER_OF_CREDIT_STATUS.APPROVED_MF;
  const canSendToMF =
    !existingLC || existingLC.currentStatus === LETTER_OF_CREDIT_STATUS.INITIAL;

  useEffect(() => {
    if (!id || typeof id !== "string") {
      setLoading(false);
      return;
    }

    const fetchConvention = async () => {
      try {
        const response = await axios.get(`/api/conventions/${id}`);
        setConvention(response.data);
      } catch (error) {
        console.error("Error fetching convention:", error);
        toast({ title: t("common.error"), variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };

    fetchConvention();
  }, [id, t]);

  if (loading) return <Loader />;

  if (!convention) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] bg-white rounded-xl shadow-sm border border-[#EAECF0]">
        <Info className="w-12 h-12 text-gray-400 mb-4" />
        <p className="text-gray-600 mb-6">{t("convention.notFound")}</p>
        <Button
          onClick={() => router.push("/approvisionnement/conventions")}
          className="bg-[#335D03]"
        >
          {t("common.back")}
        </Button>
      </div>
    );
  }

  const consultation = convention.consultationId;
  const fournisseur = convention.fournisseurId;
  const besoin = consultation?.besoinsId;
  const campaign = besoin?.campaignId;

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Action Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-[#EAECF0] shadow-sm">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.back()}
            className="rounded-full hover:bg-[#EAECF0]"
          >
            <ArrowLeft className="w-5 h-5 text-[#023F01]" />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-[#023F01]">
              {t("convention.details")}
            </h1>
            <p className="text-sm text-gray-500">Ref: {convention.reference}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {canSendToMF && (
            <Button
              onClick={() =>
                router.push(
                  `/approvisionnement/lettre-credit/${existingLC?._id}`,
                )
              }
              className="bg-blue-600 hover:bg-blue-700 shadow-sm"
            >
              <Send className="w-4 h-4 mr-2" />
              {t("convention.sendToMF")}
            </Button>
          )}
          {canCreateLC && (
            <Button
              onClick={() =>
                router.push(
                  `/approvisionnement/lettre-credit/add?conventionId=${id}`,
                )
              }
              className="bg-[#335D03] hover:bg-[#023F01] shadow-sm"
            >
              <FileText className="w-4 h-4 mr-2" />
              {t("convention.createLC")}
            </Button>
          )}
        </div>
      </div>

      {/* Status Banner */}
      {existingLC && (
        <div
          className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
            existingLC.currentStatus === LETTER_OF_CREDIT_STATUS.APPROVED_MF
              ? "bg-green-50 border-green-200"
              : "bg-blue-50 border-blue-200"
          }`}
        >
          <div className="flex items-center gap-4">
            <div
              className={`p-2 rounded-full ${existingLC.currentStatus === LETTER_OF_CREDIT_STATUS.APPROVED_MF ? "bg-green-100" : "bg-blue-100"}`}
            >
              {existingLC.currentStatus ===
              LETTER_OF_CREDIT_STATUS.APPROVED_MF ? (
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              ) : (
                <Clock className="w-6 h-6 text-blue-600" />
              )}
            </div>
            <div>
              <p className="font-bold text-gray-900 leading-none mb-1">
                {t(
                  `lettreCredit.status.${existingLC.currentStatus.toLowerCase()}`,
                )}
              </p>
              <p className="text-sm text-gray-600">
                {existingLC.currentStatus ===
                LETTER_OF_CREDIT_STATUS.APPROVED_MF
                  ? t("convention.canNowCreateLC")
                  : t("convention.waitingForMFDecision")}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              router.push(`/approvisionnement/lettre-credit/${existingLC._id}`)
            }
            className="border-[#EAECF0] bg-white"
          >
            {t("convention.viewLC")}
          </Button>
        </div>
      )}

      {/* Key Metrics Dashboard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: t("convention.totalAmount"),
            value: `${convention.montantTotal?.toLocaleString()} MRU`,
            icon: BadgeDollarSign,
            color: "text-green-600",
          },
          {
            label: t("convention.campaign"),
            value: campaign?.name,
            icon: Calendar,
            color: "text-blue-600",
          },
          {
            label: t("convention.fournisseur"),
            value: fournisseur?.name,
            icon: Building2,
            color: "text-purple-600",
          },
          {
            label: t("convention.incoterms"),
            value: convention.incoterms,
            icon: Package,
            color: "text-orange-600",
          },
        ].map((item, i) => (
          <Card key={i} className="border-[#EAECF0] shadow-sm">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <item.icon className={`w-5 h-5 ${item.color}`} />
                <Badge
                  variant="secondary"
                  className="bg-[#EAECF0] text-gray-600 text-[10px] uppercase"
                >
                  Info
                </Badge>
              </div>
              <div className="mt-3">
                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">
                  {item.label}
                </p>
                <p className="text-lg font-bold text-[#023F01] truncate">
                  {item.value || "-"}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left Side: General Info & Products */}
        <div className="lg:col-span-3 space-y-6">
          <Card className="border-[#EAECF0] shadow-sm overflow-hidden">
            <CardHeader className="bg-[#023F01] text-white py-3">
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="w-4 h-4" />
                {t("convention.conventionInfo")}
              </CardTitle>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-y-3 gap-x-8 p-4">
              <div className="space-y-1">
                <p className="text-xs text-gray-500">
                  {t("convention.createdBy")}
                </p>
                <div className="flex items-center gap-2">
                  <User className="w-3 h-3 text-[#335D03]" />
                  <span className="font-semibold text-sm text-gray-900">
                    {convention.createdBy?.name || "-"}
                  </span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-gray-500">
                  {t("convention.createdAt")}
                </p>
                <div className="flex items-center gap-2">
                  <Clock className="w-3 h-3 text-[#335D03]" />
                  <span className="font-semibold text-sm text-gray-900">
                    {convention.createdAt
                      ? format(
                          new Date(convention.createdAt),
                          "dd MMM yyyy HH:mm",
                        )
                      : "-"}
                  </span>
                </div>
              </div>
              <Separator className="md:col-span-2 bg-[#EAECF0]" />
              <div className="md:col-span-2 space-y-2">
                <p className="text-xs font-bold text-[#023F01] uppercase tracking-widest italic">
                  {t("convention.notes")}
                </p>
                <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg border border-dashed border-gray-200 min-h-[50px]">
                  {convention.notes || "No additional notes provided."}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-[#EAECF0] shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2 text-[#023F01]">
                <Package className="w-5 h-5" />
                {t("convention.products")}
              </CardTitle>
              <Badge className="bg-[#335D03]">
                {besoin?.products?.length || 0} items
              </Badge>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-y border-[#EAECF0]">
                    <tr>
                      <th className="px-6 py-4 text-left font-semibold text-gray-600 uppercase tracking-tighter">
                        Product
                      </th>
                      <th className="px-6 py-4 text-center font-semibold text-gray-600 uppercase tracking-tighter">
                        Quantity
                      </th>
                      <th className="px-6 py-4 text-right font-semibold text-gray-600 uppercase tracking-tighter">
                        Unit
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAECF0]">
                    {besoin?.products?.map((item: any, index: number) => (
                      <tr
                        key={index}
                        className="hover:bg-gray-50/50 transition-colors"
                      >
                        <td className="px-6 py-4 font-medium text-[#023F01]">
                          {item.productId?.nameFr ||
                            item.productId?.name ||
                            "-"}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="bg-[#EAECF0] px-3 py-1 rounded-full font-bold text-[#335D03]">
                            {item.quantity?.toLocaleString()}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right text-gray-500 uppercase text-xs">
                          {item.productId?.unit || "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Side: Deadlines & Documents */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-[#EAECF0] shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2 text-[#023F01]">
                <Clock className="w-5 h-5 text-orange-500" />
                {t("convention.deadlines")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-orange-50/50 p-4 rounded-xl border border-orange-100 flex justify-between items-center">
                <span className="text-sm text-gray-600">
                  {t("convention.daysBeforeLoading")}
                </span>
                <span className="font-bold text-orange-700">
                  {convention.delais?.joursAvantChargement} d
                </span>
              </div>
              <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 flex justify-between items-center">
                <span className="text-sm text-gray-600">
                  {t("convention.daysBeforeReception")}
                </span>
                <span className="font-bold text-blue-700">
                  {convention.delais?.joursAvantReception} d
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-[#EAECF0] shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2 text-[#023F01]">
                <FileText className="w-5 h-5 text-gray-400" />
                {t("convention.documents")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {convention.documentFiles?.length > 0 ? (
                convention.documentFiles.map((doc: any, index: number) => {
                  const docName = doc.title || doc.type;
                  const truncatedName =
                    docName?.length > 20
                      ? docName.slice(0, 20) + "..."
                      : docName;
                  return (
                    <div
                      key={index}
                      className="group border rounded-xl p-3 hover:border-[#335D03] hover:shadow-md transition-all bg-white"
                    >
                      <p
                        className="font-bold text-xs text-gray-400 uppercase mb-2 group-hover:text-[#335D03]"
                        title={docName}
                      >
                        {truncatedName}
                      </p>
                      <FilePreview fileUrl={doc.url} />
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 border-2 border-dashed rounded-xl border-[#EAECF0]">
                  <p className="text-sm text-gray-400 italic font-medium tracking-wide">
                    No documents attached
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("convention.details"),
})(ConventionDetails);

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

import { withAppLayout } from "@/components/layout/withAppLayout";
import {
  useConsultation,
  useAttribuerConsultation,
  useUpdateConsultation,
} from "@/lib/api/hooks/useConsultations";
import { useCampagnes } from "@/lib/api/hooks/useCampagnes";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "next-i18next";
import { useRouter } from "next/router";
import { format } from "date-fns";
import {
  ArrowLeft,
  Calendar,
  Users,
  Clock,
  FileText,
  Award,
  Eye,
  X,
  Download,
  Lock,
  FileSignature,
  Pencil,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AttribuerConsultationModal } from "@/components/forms/AttribuerConsultationModal";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useToast } from "@/hooks/use-toast";
import Loader from "@/components/layout/Loader";

function ConsultationDetails() {
  const router = useRouter();
  const { t } = useTranslation("common");
  const { id } = router.query;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState<any>(null);
  const [mounted, setMounted] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setMounted(true);
  }, []);

  const { data: consultation, isLoading } = useConsultation(id as string);
  const attribuerMutation = useAttribuerConsultation();
  const updateMutation = useUpdateConsultation();

  // Fetch campaigns to get current open campaign
  const { data: campagnesData } = useCampagnes({ page: 1, limit: 100 });
  const openCampaign = (campagnesData?.data || []).find((c: any) => c.status === "OPEN");

  const handleCloseConsultation = async () => {
    if (id) {
      try {
        await updateMutation.mutateAsync({
          id: id as string,
          data: { action: "close" } as any,
        });
        toast({
          title: t("consultations.success"),
          description: t("consultations.closedSuccessfully"),
        });
      } catch (error: any) {
        toast({
          title: t("consultations.error"),
          description:
            error?.response?.data?.message || t("consultations.closeError"),
          variant: "destructive",
        });
      }
    }
  };

  const handleConfirmAttribution = async (
    attributions: { productId: string; fournisseurId: string }[],
  ) => {
    if (id) {
      try {
        await attribuerMutation.mutateAsync({
          id: id as string,
          attributions,
        });
        setIsModalOpen(false);
        toast({
          title: t("consultations.success"),
          description: t("consultations.attributedSuccessfully"),
        });
      } catch (error: any) {
        toast({
          title: t("consultations.error"),
          description:
            error?.response?.data?.message ||
            t("consultations.attributionError"),
          variant: "destructive",
        });
      }
    }
  };

  if (isLoading) {
    return <Loader />;
  }

  if (!consultation) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p>{t("consultations.consultationNotFound")}</p>
      </div>
    );
  }

  const besoin =
    consultation.besoinsId && typeof consultation.besoinsId === "object"
      ? (consultation.besoinsId as any)
      : null;

  // Get workflow status
  const workflow =
    consultation.workflowId && typeof consultation.workflowId === "object"
      ? (consultation.workflowId as any)
      : null;
  const workflowStatus = workflow?.status || "CONSULTATION_OPENED";

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<
      string,
      { bg: string; text: string; label: string }
    > = {
      CONSULTATION_OPENED: {
        bg: "bg-blue-100",
        text: "text-blue-800",
        label: "CONSULTATION_OPENED",
      },
      FOURNISSEUR_INVITED: {
        bg: "bg-yellow-100",
        text: "text-yellow-800",
        label: "FOURNISSEUR_INVITED",
      },
      OFFERS_ADDED: {
        bg: "bg-orange-100",
        text: "text-orange-800",
        label: "OFFERS_ADDED",
      },
      CONSULTATION_CLOSED: {
        bg: "bg-purple-100",
        text: "text-purple-800",
        label: "CONSULTATION_CLOSED",
      },
      OFFERS_SELECTED: {
        bg: "bg-green-100",
        text: "text-green-800",
        label: "OFFERS_SELECTED",
      },
    };

    const config = statusConfig[status] || {
      bg: "bg-gray-100",
      text: "text-gray-800",
      label: status,
    };

    return (
      <span
        className={`px-3 py-1 rounded-full text-sm font-medium ${config.bg} ${config.text}`}
      >
        {t(`workflow.status.${config.label}`)}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => router.push("/approvisionnement/consultations")}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          {t("consultations.back")}
        </Button>
        <div className="flex items-center gap-3">
          {/* Close Consultation button - shown when offers have been added */}
          {workflowStatus === "OFFERS_ADDED" && (
            <Button
              onClick={handleCloseConsultation}
              disabled={updateMutation.isPending}
              className="bg-purple-600 hover:bg-purple-700 flex items-center gap-2"
            >
              <Lock className="w-4 h-4" />
              {t("consultations.closeConsultation")}
            </Button>
          )}
          {/* Assign Consultation button - shown when consultation is closed */}
          {workflowStatus === "CONSULTATION_CLOSED" &&
            consultation.productOffers &&
            consultation.productOffers.length > 0 && (
              <Button
                onClick={() => setIsModalOpen(true)}
                className="bg-green-600 hover:bg-green-700 flex items-center gap-2"
              >
                <Award className="w-4 h-4" />
                {t("consultations.assignConsultation")}
              </Button>
            )}
          {/* Create Convention button - shown when offers are selected */}
          {workflowStatus === "OFFERS_SELECTED" && (
            <Button
              onClick={() => router.push(`/approvisionnement/conventions`)}
              className="bg-[#2E7D32] hover:bg-[#1B5E20] flex items-center gap-2"
            >
              <FileSignature className="w-4 h-4" />
              {t("consultations.createConvention")}
            </Button>
          )}
          {getStatusBadge(workflowStatus)}
        </div>
      </div>

      {/* Main Info Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] px-6 py-4">
          <h1 className="text-xl font-semibold text-white">
            {t("consultations.details")}
          </h1>
        </div>

        <div className="p-6 space-y-6">
          {/* Consultation Dates */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#2E7D32]" />
              {t("consultations.consultationDates")}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <p className="text-sm font-medium text-blue-900">
                    {t("consultations.launchDate")}
                  </p>
                </div>
                <p className="text-lg font-semibold text-blue-900">
                  {consultation.launchDateAt
                    ? format(new Date(consultation.launchDateAt), "dd/MM/yyyy")
                    : "N/A"}
                </p>
              </div>

              <div className="bg-green-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-green-600" />
                  <p className="text-sm font-medium text-green-900">
                    {t("consultations.openingDate")}
                  </p>
                </div>
                <p className="text-lg font-semibold text-green-900">
                  {consultation.submissionOpeningDateAt
                    ? format(
                        new Date(consultation.submissionOpeningDateAt),
                        "dd/MM/yyyy",
                      )
                    : "N/A"}
                </p>
              </div>

              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-purple-600" />
                  <p className="text-sm font-medium text-purple-900">
                    {t("consultations.openingTime")}
                  </p>
                </div>
                <p className="text-lg font-semibold text-purple-900">
                  {consultation.actualOpeningTimeAt
                    ? format(
                        new Date(consultation.actualOpeningTimeAt),
                        "HH:mm",
                      )
                    : "N/A"}
                </p>
              </div>
            </div>
          </div>

          {/* Invited Suppliers */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-[#2E7D32]" />
              {t("consultations.invitedSuppliers")}
            </h2>
            {consultation.invitedFournisseurs &&
            Array.isArray(consultation.invitedFournisseurs) &&
            consultation.invitedFournisseurs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {consultation.invitedFournisseurs.map(
                  (fournisseur: any, index: number) => (
                    <div
                      key={index}
                      className="bg-gradient-to-br from-gray-50 to-gray-100 p-4 rounded-lg border border-gray-200"
                    >
                      <p className="font-semibold text-gray-900">
                        {typeof fournisseur === "object"
                          ? fournisseur.name || "N/A"
                          : fournisseur}
                      </p>
                      {typeof fournisseur === "object" &&
                        fournisseur.contactEmail && (
                          <p className="text-sm text-gray-600 mt-1">
                            {fournisseur.contactEmail}
                          </p>
                        )}
                    </div>
                  ),
                )}
              </div>
            ) : (
              <p className="text-gray-500 italic">
                {t("consultations.noInvitedSuppliers")}
              </p>
            )}
          </div>

          {/* Products Table */}
          {besoin?.products &&
            Array.isArray(besoin.products) &&
            besoin.products.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  {t("consultations.requestedProducts")}
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-[#2E7D32] text-white">
                        <th className="text-left px-4 py-3 text-sm font-medium">
                          {t("consultations.product")}
                        </th>
                        <th className="text-left px-4 py-3 text-sm font-medium">
                          {t("consultations.quantity")}
                        </th>
                        {(workflowStatus === "CONSULTATION_CLOSED" ||
                          workflowStatus === "OFFERS_SELECTED") &&
                          consultation.productAttributions &&
                          consultation.productAttributions.length > 0 && (
                            <th className="text-left px-4 py-3 text-sm font-medium">
                              {t("consultations.assignedSupplier")}
                            </th>
                          )}
                      </tr>
                    </thead>
                    <tbody>
                      {besoin.products.map((product: any, index: number) => {
                        // Find the attribution for this product
                        const productId =
                          product.productId?._id || product.productId;
                        const attribution =
                          consultation.productAttributions?.find(
                            (attr: any) => {
                              const attrProductId =
                                attr.productId?._id || attr.productId;
                              return (
                                attrProductId?.toString() ===
                                productId?.toString()
                              );
                            },
                          );
                        const assignedSupplier =
                          typeof attribution?.fournisseurId === "object" &&
                          attribution.fournisseurId !== null
                            ? (attribution.fournisseurId as { name?: string })
                            : null;

                        return (
                          <tr
                            key={index}
                            className={
                              index % 2 === 0 ? "bg-white" : "bg-gray-50"
                            }
                          >
                            <td className="px-4 py-3 text-sm text-gray-700 border-b border-gray-200">
                              {product.productId?.nameFr ||
                                product.productId?.name ||
                                "N/A"}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-700 border-b border-gray-200">
                              {product.quantity?.toLocaleString() || 0}{" "}
                              {product.productId?.unit || ""}
                            </td>
                            {(workflowStatus === "CONSULTATION_CLOSED" ||
                              workflowStatus === "OFFERS_SELECTED") &&
                              consultation.productAttributions &&
                              consultation.productAttributions.length > 0 && (
                                <td className="px-4 py-3 text-sm border-b border-gray-200">
                                  {assignedSupplier && assignedSupplier.name ? (
                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                      {assignedSupplier.name}
                                    </span>
                                  ) : (
                                    <span className="text-gray-500 italic">
                                      {t("consultations.notAssigned")}
                                    </span>
                                  )}
                                </td>
                              )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          {/* Offers List */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">
                {t("consultations.receivedOffers")}
              </h2>
              {workflowStatus !== "CONSULTATION_CLOSED" &&
                workflowStatus !== "OFFERS_SELECTED" && (
                  <Button
                    onClick={() =>
                      router.push(
                        `/approvisionnement/consultations/${consultation._id}/add-offer`,
                      )
                    }
                    className="bg-[#2E7D32] hover:bg-[#1B5E20]"
                  >
                    + {t("consultations.addOffer")}
                  </Button>
                )}
            </div>
            {consultation.productOffers &&
            Array.isArray(consultation.productOffers) &&
            consultation.productOffers.length > 0 ? (
              <div className="space-y-4">
                {/* Group offers by supplier */}
                {(() => {
                  const offersBySupplier = consultation.productOffers.reduce(
                    (acc: any, offer: any) => {
                      const supplierId =
                        typeof offer.fournisseurId === "object"
                          ? offer.fournisseurId._id
                          : offer.fournisseurId;
                      if (!acc[supplierId]) {
                        acc[supplierId] = {
                          supplier:
                            typeof offer.fournisseurId === "object"
                              ? offer.fournisseurId
                              : null,
                          products: [],
                        };
                      }
                      acc[supplierId].products.push(offer);
                      return acc;
                    },
                    {},
                  );

                  return Object.values(offersBySupplier).map(
                    (supplierGroup: any, index: number) => {
                      // Alternate between different green shades for each supplier
                      const gradientColors = [
                        "from-[#2E7D32] to-[#388E3C]",
                        "from-[#388E3C] to-[#43A047]",
                        "from-[#43A047] to-[#4CAF50]",
                      ];
                      const gradientClass =
                        gradientColors[index % gradientColors.length];

                      return (
                        <div
                          key={index}
                          className="border border-gray-200 rounded-lg overflow-hidden"
                        >
                          <div
                            className={`bg-gradient-to-r ${gradientClass} px-4 py-3`}
                          >
                            <h3 className="text-white font-semibold">
                              {supplierGroup.supplier?.name ||
                                t("consultations.unknownSupplier")}
                            </h3>
                            {supplierGroup.supplier?.email && (
                              <p className="text-green-100 text-sm">
                                {supplierGroup.supplier.email}
                              </p>
                            )}
                          </div>
                          <div className="overflow-x-auto">
                            <table className="w-full">
                              <thead>
                                <tr className="bg-gray-50 border-b border-gray-200">
                                  <th className="text-left px-4 py-2 text-xs font-medium text-gray-600">
                                    {t("consultations.product")}
                                  </th>
                                  <th className="text-left px-4 py-2 text-xs font-medium text-gray-600">
                                    {t("consultations.unitPrice")}
                                  </th>
                                  <th className="text-left px-4 py-2 text-xs font-medium text-gray-600">
                                    {t("consultations.documents")}
                                  </th>
                                  <th className="text-left px-4 py-2 text-xs font-medium text-gray-600">
                                    {t("consultations.status")}
                                  </th>
                                  <th className="text-center px-4 py-2 text-xs font-medium text-gray-600">
                                    {t("consultations.actions")}
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {supplierGroup.products.map(
                                  (productOffer: any, prodIndex: number) => {
                                    const product =
                                      typeof productOffer.productId === "object"
                                        ? productOffer.productId
                                        : null;
                                    return (
                                      <tr
                                        key={prodIndex}
                                        className={
                                          prodIndex % 2 === 0
                                            ? "bg-white"
                                            : "bg-gray-50"
                                        }
                                      >
                                        <td className="px-4 py-3 text-sm text-gray-900 border-b border-gray-200">
                                          {product?.nameFr ||
                                            product?.name ||
                                            "N/A"}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-700 border-b border-gray-200">
                                          {productOffer.price
                                            ? `${productOffer.price.toLocaleString()} MRU`
                                            : t("consultations.notSpecified")}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-700 border-b border-gray-200">
                                          {productOffer.documents &&
                                          productOffer.documents.length > 0 ? (
                                            <span className="text-blue-600">
                                              {productOffer.documents.length}{" "}
                                              {t("consultations.document")}
                                            </span>
                                          ) : (
                                            <span className="text-gray-400">
                                              {t("consultations.none")}
                                            </span>
                                          )}
                                        </td>
                                        <td className="px-4 py-3 text-sm border-b border-gray-200">
                                          {productOffer.isSelected ? (
                                            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                                              {t("consultations.selected")}
                                            </span>
                                          ) : (
                                            <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                                              {t("consultations.pending")}
                                            </span>
                                          )}
                                        </td>
                                        <td className="px-4 py-3 text-sm border-b border-gray-200">
                                          <div className="flex justify-center gap-1">
                                            <Button
                                              variant="ghost"
                                              size="sm"
                                              onClick={() =>
                                                setSelectedOffer(productOffer)
                                              }
                                              className="text-[#2E7D32] hover:text-[#1B5E20] hover:bg-green-50"
                                            >
                                              <Eye className="w-4 h-4" />
                                            </Button>
                                            {workflowStatus !==
                                              "CONSULTATION_CLOSED" &&
                                              workflowStatus !==
                                                "OFFERS_SELECTED" && (
                                                <Button
                                                  variant="ghost"
                                                  size="sm"
                                                  onClick={() => {
                                                    const prodId =
                                                      typeof productOffer.productId ===
                                                      "object"
                                                        ? productOffer.productId
                                                            ._id
                                                        : productOffer.productId;
                                                    const fournId =
                                                      typeof productOffer.fournisseurId ===
                                                      "object"
                                                        ? productOffer
                                                            .fournisseurId._id
                                                        : productOffer.fournisseurId;
                                                    router.push(
                                                      `/approvisionnement/consultations/${id}/edit-offer?productId=${prodId}&fournisseurId=${fournId}`,
                                                    );
                                                  }}
                                                  className="text-blue-500 hover:text-blue-700 hover:bg-blue-50"
                                                >
                                                  <Pencil className="w-4 h-4" />
                                                </Button>
                                              )}
                                          </div>
                                        </td>
                                      </tr>
                                    );
                                  },
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      );
                    },
                  );
                })()}
              </div>
            ) : (
              <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                <p className="text-gray-500 mb-4">
                  {t("consultations.noOffersYet")}
                </p>
                {workflowStatus !== "CONSULTATION_CLOSED" &&
                  workflowStatus !== "OFFERS_SELECTED" && (
                    <Button
                      onClick={() =>
                        router.push(
                          `/approvisionnement/consultations/${consultation._id}/add-offer`,
                        )
                      }
                      className="bg-[#2E7D32] hover:bg-[#1B5E20]"
                    >
                      {t("consultations.addFirstOffer")}
                    </Button>
                  )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Attribution Modal */}
      <AttribuerConsultationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        productOffers={(consultation.productOffers || []) as any}
        products={(besoin?.products || []) as any}
        onConfirm={handleConfirmAttribution}
        isLoading={attribuerMutation.isPending}
      />

      {/* Offer Details Modal */}
      {selectedOffer &&
        mounted &&
        createPortal(
          <div
            className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-[9999] p-4"
            onClick={() => setSelectedOffer(null)}
          >
            <div
              className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-[#2E7D32] to-[#388E3C] px-6 py-4 sticky top-0">
                <h2 className="text-xl font-semibold text-white">
                  {t("consultations.offerDetails")}
                </h2>
              </div>

              {/* Modal Content */}
              <div className="p-6 space-y-6">
                {/* Supplier Information */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-600 mb-3">
                    {t("consultations.supplier")}
                  </h3>
                  <div className="space-y-2">
                    <p className="text-lg font-semibold text-gray-900">
                      {typeof selectedOffer.fournisseurId === "object"
                        ? selectedOffer.fournisseurId.name
                        : "N/A"}
                    </p>
                    {typeof selectedOffer.fournisseurId === "object" && (
                      <>
                        {selectedOffer.fournisseurId.email && (
                          <p className="text-sm text-gray-600">
                            <span className="font-medium">
                              {t("consultations.email")}:
                            </span>{" "}
                            {selectedOffer.fournisseurId.email}
                          </p>
                        )}
                        {selectedOffer.fournisseurId.address && (
                          <p className="text-sm text-gray-600">
                            <span className="font-medium">
                              {t("consultations.address")}:
                            </span>{" "}
                            {selectedOffer.fournisseurId.address}
                          </p>
                        )}
                        {selectedOffer.fournisseurId.country && (
                          <p className="text-sm text-gray-600">
                            <span className="font-medium">
                              {t("consultations.country")}:
                            </span>{" "}
                            {selectedOffer.fournisseurId.country}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* Product Information */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-600 mb-3">
                    {t("consultations.product")}
                  </h3>
                  <div className="space-y-2">
                    <p className="text-lg font-semibold text-gray-900">
                      {typeof selectedOffer.productId === "object"
                        ? selectedOffer.productId.nameFr ||
                          selectedOffer.productId.name
                        : "N/A"}
                    </p>
                    {typeof selectedOffer.productId === "object" &&
                      selectedOffer.productId.unit && (
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">
                            {t("consultations.unit")}:
                          </span>{" "}
                          {selectedOffer.productId.unit}
                        </p>
                      )}
                  </div>
                </div>

                {/* Price */}
                <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
                  <h3 className="text-sm font-medium text-gray-600 mb-2">
                    {t("consultations.unitPrice")}
                  </h3>
                  <p className="text-2xl font-bold text-[#2E7D32]">
                    {selectedOffer.price
                      ? `${selectedOffer.price.toLocaleString()} MRU`
                      : t("consultations.notSpecified")}
                  </p>
                </div>

                {/* Status */}
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-600">
                    {t("consultations.status")}:
                  </span>
                  {selectedOffer.isSelected ? (
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                      {t("consultations.selected")}
                    </span>
                  ) : (
                    <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                      {t("consultations.pending")}
                    </span>
                  )}
                </div>

                {/* Documents */}
                <div>
                  <h3 className="text-sm font-medium text-gray-600 mb-3">
                    {t("consultations.documents")}
                  </h3>
                  {selectedOffer.documents &&
                  selectedOffer.documents.length > 0 ? (
                    <div className="space-y-2">
                      {selectedOffer.documents.map(
                        (doc: string, index: number) => {
                          // If doc starts with /, it's already a full path
                          // Otherwise, use the API endpoint to find and serve the file
                          const fileUrl = doc.startsWith("/")
                            ? doc
                            : `/api/consultations/${consultation._id}/documents/${doc}`;

                          return (
                            <a
                              key={index}
                              href={fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-between p-3 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors group"
                            >
                              <div className="flex items-center gap-3">
                                <FileText className="w-5 h-5 text-blue-600" />
                                <span className="text-sm text-gray-900 break-all">
                                  {doc.split("/").pop()}
                                </span>
                              </div>
                              <Download className="w-4 h-4 text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </a>
                          );
                        },
                      )}
                    </div>
                  ) : (
                    <p className="text-gray-500 italic text-sm">
                      {t("consultations.noDocuments")}
                    </p>
                  )}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="border-t border-gray-200 px-6 py-4 flex justify-end sticky bottom-0 bg-white">
                <Button
                  onClick={() => setSelectedOffer(null)}
                  className="bg-[#2E7D32] hover:bg-[#1B5E20]"
                >
                  {t("consultations.close")}
                </Button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("consultations.details"),
})(ConsultationDetails);

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

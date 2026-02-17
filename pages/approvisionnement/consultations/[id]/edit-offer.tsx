import { withAppLayout } from "@/components/layout/withAppLayout";
import {
  useConsultation,
  useUpdateConsultation,
} from "@/lib/api/hooks/useConsultations";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "next-i18next";
import { useRouter } from "next/router";
import { useState, useRef, useEffect } from "react";
import {
  ArrowLeft,
  Package,
  Upload,
  FileText,
  X,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import Loader from "@/components/layout/Loader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface UploadedFile {
  type: string;
  url: string;
  title: string;
}

function EditOfferToConsultation() {
  const router = useRouter();
  const { t } = useTranslation("common");
  const { id, productId, fournisseurId } = router.query;
  const [price, setPrice] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [existingDocuments, setExistingDocuments] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: consultation, isLoading } = useConsultation(id as string);
  const updateConsultation = useUpdateConsultation();

  // Find the existing offer
  const existingOffer = consultation?.productOffers?.find((offer: any) => {
    const offProdId =
      typeof offer.productId === "object"
        ? offer.productId._id
        : offer.productId;
    const offFourId =
      typeof offer.fournisseurId === "object"
        ? offer.fournisseurId._id
        : offer.fournisseurId;
    return offProdId === productId && offFourId === fournisseurId;
  });

  // Get product and supplier info from the offer
  const product =
    existingOffer && typeof existingOffer.productId === "object"
      ? existingOffer.productId
      : null;
  const supplier =
    existingOffer && typeof existingOffer.fournisseurId === "object"
      ? existingOffer.fournisseurId
      : null;

  // Initialize form with existing data
  useEffect(() => {
    if (existingOffer) {
      setPrice(existingOffer.price?.toString() || "");
      setExistingDocuments(existingOffer.documents || []);
    }
  }, [existingOffer]);

  if (isLoading) {
    return <Loader />;
  }

  if (!consultation) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p className="text-red-600 mb-4">
          {t("consultations.consultationNotFound")}
        </p>
        <Button onClick={() => router.push("/approvisionnement/consultations")}>
          {t("consultations.backToConsultations")}
        </Button>
      </div>
    );
  }

  if (!existingOffer) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p className="text-red-600 mb-4">{t("consultations.offerNotFound")}</p>
        <Button
          onClick={() => router.push(`/approvisionnement/consultations/${id}`)}
        >
          {t("consultations.back")}
        </Button>
      </div>
    );
  }

  // Get workflow status
  const workflow =
    consultation.workflowId && typeof consultation.workflowId === "object"
      ? (consultation.workflowId as any)
      : null;
  const workflowStatus = workflow?.status || "CONSULTATION_OPENED";

  if (
    workflowStatus !== "CONSULTATION_OPENED" &&
    workflowStatus !== "FOURNISSEUR_INVITED" &&
    workflowStatus !== "OFFERS_ADDED"
  ) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p className="text-orange-600 mb-4">
          {t("consultations.consultationClosed")}
        </p>
        <Button onClick={() => router.push("/approvisionnement/consultations")}>
          {t("consultations.backToConsultations")}
        </Button>
      </div>
    );
  }

  // File handling functions
  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const newFiles = Array.from(files);
    setPendingFiles((prev) => [...prev, ...newFiles]);
  };

  const removePendingFile = (index: number) => {
    setPendingFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExistingDocument = (index: number) => {
    setExistingDocuments((prev) => prev.filter((_, i) => i !== index));
  };

  const uploadFilesToServer = async (): Promise<string[]> => {
    if (pendingFiles.length === 0) return [];

    setIsUploading(true);
    try {
      const uploadPromises = pendingFiles.map(async (file) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("resourceType", "consultations");

        const res = await fetch("/api/upload/presigned-url", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) throw new Error("Upload failed");
        const result = await res.json();
        return result.url;
      });

      const newUrls = await Promise.all(uploadPromises);
      setPendingFiles([]);
      return newUrls;
    } finally {
      setIsUploading(false);
    }
  };

  const handleFormSubmit = async () => {
    try {
      const numPrice = price ? parseFloat(price) : null;

      if (numPrice === null || numPrice <= 0) {
        toast({
          title: t("consultations.error"),
          description: t("consultations.priceRequired"),
          variant: "destructive",
        });
        return;
      }

      setIsSubmitting(true);

      // Upload pending files first
      const newDocUrls = await uploadFilesToServer();

      // Combine existing documents with new uploads
      const allDocuments = [...existingDocuments, ...newDocUrls];

      // Update the specific product offer
      const updatedProductOffers = consultation.productOffers.map(
        (offer: any) => {
          const offProdId =
            typeof offer.productId === "object"
              ? offer.productId._id
              : offer.productId;
          const offFourId =
            typeof offer.fournisseurId === "object"
              ? offer.fournisseurId._id
              : offer.fournisseurId;

          if (offProdId === productId && offFourId === fournisseurId) {
            return {
              productId: offProdId,
              fournisseurId: offFourId,
              price: numPrice,
              documents: allDocuments,
              isSelected: offer.isSelected,
            };
          }
          return {
            productId: offProdId,
            fournisseurId: offFourId,
            price: offer.price,
            documents: offer.documents || [],
            isSelected: offer.isSelected,
          };
        },
      );

      await updateConsultation.mutateAsync({
        id: id as string,
        data: { productOffers: updatedProductOffers as any },
      });

      toast({
        title: t("consultations.success"),
        description: t("consultations.offerUpdatedSuccessfully"),
      });

      router.push(`/approvisionnement/consultations/${id}`);
    } catch (error: any) {
      toast({
        title: t("consultations.error"),
        description:
          error.response?.data?.message || t("consultations.updateOfferError"),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getFileNameFromUrl = (url: string) => {
    try {
      const parts = url.split("/");
      return decodeURIComponent(parts[parts.length - 1]);
    } catch {
      return url;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => router.push(`/approvisionnement/consultations/${id}`)}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          {t("consultations.back")}
        </Button>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100">
        <div className="p-6">
          {/* Supplier Info */}
          <div className="mb-6 p-4 bg-gradient-to-r from-[#2E7D32] to-[#388E3C] rounded-lg text-white">
            <h2 className="text-lg font-semibold mb-1">
              {supplier?.name || t("consultations.unknownSupplier")}
            </h2>
            {supplier?.email && (
              <p className="text-green-100 text-sm">{supplier.email}</p>
            )}
          </div>

          {/* Product Info */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-white rounded-lg shadow-sm">
                <Package className="w-6 h-6 text-[#2E7D32]" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">
                  {product?.nameFr ||
                    product?.name ||
                    t("consultations.noName")}
                </h3>
                {product?.nameAr && (
                  <p className="text-sm text-gray-500">{product.nameAr}</p>
                )}
              </div>
            </div>
          </div>

          {/* Price Input */}
          <div className="mb-6">
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">
              {t("consultations.unitPrice")}{" "}
              <span className="text-red-500">*</span>
            </Label>
            <div className="flex items-center gap-2 max-w-xs">
              <Input
                type="number"
                step="any"
                min="0"
                placeholder="0.00"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="flex-1"
              />
              <span className="text-sm text-gray-500 font-medium">MRU</span>
            </div>
          </div>

          {/* Existing Documents */}
          {existingDocuments.length > 0 && (
            <div className="mb-6">
              <Label className="text-sm font-semibold text-gray-700 mb-2 block">
                {t("consultations.existingDocuments")}
              </Label>
              <div className="space-y-2">
                {existingDocuments.map((docUrl, idx) => (
                  <div
                    key={`existing-${idx}`}
                    className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-lg px-3 py-2"
                  >
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <FileText className="w-4 h-4 text-blue-600 flex-shrink-0" />
                      <span className="text-sm text-gray-700 truncate">
                        {getFileNameFromUrl(docUrl)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <a
                        href={docUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-500 hover:text-blue-700 p-1"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                      <button
                        type="button"
                        onClick={() => removeExistingDocument(idx)}
                        className="text-gray-400 hover:text-red-500 p-1"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Document Upload Section */}
          <div className="mb-6">
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">
              {t("consultations.addMoreDocuments")}
            </Label>
            <p className="text-sm text-gray-500 mb-3">
              {t("consultations.uploadOfferDocsDescription")}
            </p>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-[#335D03] transition-colors">
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                multiple
                accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                onChange={(e) => handleFileSelect(e.target.files)}
              />
              <button
                type="button"
                className="w-full flex flex-col items-center justify-center cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="w-8 h-8 text-gray-400 mb-2" />
                <p className="text-sm text-gray-600">
                  {t("consultations.clickToUploadDocs")}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  PDF, DOC, XLS, PNG, JPG
                </p>
              </button>
            </div>

            {/* Pending Files */}
            {pendingFiles.length > 0 && (
              <div className="mt-3 space-y-2">
                <p className="text-xs text-gray-500 font-medium">
                  {t("consultations.pendingUpload")}
                </p>
                {pendingFiles.map((file, idx) => (
                  <div
                    key={`pending-${idx}`}
                    className="flex items-center justify-between bg-yellow-50 border border-yellow-200 rounded-lg px-3 py-2"
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-yellow-600" />
                      <span className="text-sm text-gray-700 truncate max-w-[200px]">
                        {file.name}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removePendingFile(idx)}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex justify-end pt-4 border-t">
            <Button
              onClick={handleFormSubmit}
              disabled={isSubmitting || isUploading || !price}
              className="bg-[#335D03] hover:bg-[#2a4d02]"
            >
              {isSubmitting || isUploading
                ? t("common.loading")
                : t("consultations.updateOffer")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("consultations.editOfferTitle"),
})(EditOfferToConsultation);

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

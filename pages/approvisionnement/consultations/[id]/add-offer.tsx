import { withAppLayout } from "@/components/layout/withAppLayout";
import {
  useConsultation,
  useUpdateConsultation,
} from "@/lib/api/hooks/useConsultations";
import { useFournisseurs } from "@/lib/api/hooks/useFournisseurs";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "next-i18next";
import { useRouter } from "next/router";
import { useMemo, useState, useRef } from "react";
import { ArrowLeft, Check, Package, Upload, FileText, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import Loader from "@/components/layout/Loader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ProductPrice {
  productId: string;
  price: number | null;
}

interface UploadedFile {
  type: string;
  url: string;
  title: string;
}

function AddOfferToConsultation() {
  const router = useRouter();
  const { t } = useTranslation("common");
  const { id } = router.query;
  const [selectedFournisseur, setSelectedFournisseur] = useState<string>("");
  const [productPrices, setProductPrices] = useState<ProductPrice[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: consultation, isLoading } = useConsultation(id as string);
  const { data: fournisseursData } = useFournisseurs({ limit: 100 });
  const updateConsultation = useUpdateConsultation();

  const fournisseurOptions = useMemo(() => {
    return (
      fournisseursData?.data?.map((f: any) => ({
        label: f.name,
        value: f._id,
      })) || []
    );
  }, [fournisseursData]);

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

  const removeUploadedFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const uploadFilesToServer = async (): Promise<UploadedFile[]> => {
    if (pendingFiles.length === 0) return uploadedFiles;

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

        return {
          type: "offerDocument",
          url: result.url,
          title: file.name,
        };
      });

      const newUploads = await Promise.all(uploadPromises);
      const allFiles = [...uploadedFiles, ...newUploads];
      setUploadedFiles(allFiles);
      setPendingFiles([]);
      return allFiles;
    } finally {
      setIsUploading(false);
    }
  };

  const handleFormSubmit = async () => {
    try {
      if (!selectedFournisseur) {
        toast({
          title: t("consultations.error"),
          description: t("consultations.supplierRequired"),
          variant: "destructive",
        });
        return;
      }

      if (productPrices.length === 0) {
        toast({
          title: t("consultations.error"),
          description: t("consultations.selectAtLeastOneProduct"),
          variant: "destructive",
        });
        return;
      }

      setIsSubmitting(true);

      // Upload pending files first
      const uploadedDocs = await uploadFilesToServer();

      // Create product offers for each product with price
      // documents field expects array of URLs (strings)
      const newProductOffers = productPrices.map((pp) => ({
        productId: pp.productId,
        fournisseurId: selectedFournisseur,
        price: pp.price,
        documents: uploadedDocs.map((d) => d.url),
        isSelected: false,
      }));

      // Add the new product offers to existing ones
      const updatedProductOffers = [
        ...(consultation.productOffers || []),
        ...newProductOffers,
      ];

      await updateConsultation.mutateAsync({
        id: id as string,
        data: { productOffers: updatedProductOffers as any },
      });

      toast({
        title: t("consultations.success"),
        description: t("consultations.offersAddedSuccessfully"),
      });

      router.push(`/approvisionnement/consultations/${id}`);
    } catch (error: any) {
      toast({
        title: t("consultations.error"),
        description:
          error.response?.data?.message || t("consultations.addOfferError"),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const besoin =
    consultation.besoinsId && typeof consultation.besoinsId === "object"
      ? (consultation.besoinsId as any)
      : null;

  const campaign =
    besoin?.campaignId && typeof besoin.campaignId === "object"
      ? (besoin.campaignId as any)
      : null;

  const products = besoin?.products || [];

  const handlePriceChange = (productId: string, price: string) => {
    const numPrice = price ? parseFloat(price) : null;
    setProductPrices((prev) => {
      const existing = prev.find((p) => p.productId === productId);
      if (existing) {
        if (numPrice === null) {
          // Remove if price is cleared
          return prev.filter((p) => p.productId !== productId);
        }
        return prev.map((p) =>
          p.productId === productId ? { ...p, price: numPrice } : p,
        );
      } else if (numPrice !== null) {
        return [...prev, { productId, price: numPrice }];
      }
      return prev;
    });
  };

  const getProductPrice = (productId: string) => {
    const pp = productPrices.find((p) => p.productId === productId);
    return pp?.price?.toString() || "";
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
          {/* Consultation Info */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h2 className="text-sm font-semibold text-gray-700 mb-3">
              {t("consultations.consultationInfo")}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-gray-600">
                  {t("consultations.campaign")}:
                </span>
                <span className="ml-2 font-medium text-gray-900">
                  {campaign?.name || "N/A"}
                </span>
              </div>
              <div>
                <span className="text-gray-600">
                  {t("consultations.status")}:
                </span>
                <span className="ml-2 px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs font-medium">
                  {consultation.status}
                </span>
              </div>
            </div>
          </div>

          {/* Fournisseur Selection */}
          <div className="mb-6">
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">
              {t("consultations.supplier")}{" "}
              <span className="text-red-500">*</span>
            </Label>
            <Select
              value={selectedFournisseur}
              onValueChange={setSelectedFournisseur}
            >
              <SelectTrigger className="w-full max-w-md">
                <SelectValue placeholder={t("consultations.selectSupplier")} />
              </SelectTrigger>
              <SelectContent>
                {fournisseurOptions.map((f: any) => (
                  <SelectItem key={f.value} value={f.value}>
                    {f.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Product Prices */}
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-gray-700 mb-3">
              {t("consultations.productPrices")}
              <span className="text-red-500 ml-1">*</span>
            </h2>
            <p className="text-sm text-gray-500 mb-4">
              {t("consultations.enterPriceForEachProduct")}
            </p>
            {products.length === 0 ? (
              <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-center">
                <p className="text-gray-500">
                  {t("consultations.noProductsAvailable")}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {products.map((product: any, index: number) => {
                  const productObj =
                    typeof product.productId === "object"
                      ? product.productId
                      : null;
                  if (!productObj) return null;

                  const hasPrice = productPrices.some(
                    (p) => p.productId === productObj._id,
                  );

                  return (
                    <div
                      key={productObj._id || index}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        hasPrice
                          ? "border-green-500 bg-green-50"
                          : "border-gray-200 bg-white"
                      }`}
                    >
                      <div className="flex flex-col md:flex-row md:items-center gap-4">
                        <div className="flex items-start gap-3 flex-1">
                          <div className="p-2 bg-gray-100 rounded-lg">
                            <Package className="w-5 h-5 text-gray-600" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-800">
                              {productObj.nameFr ||
                                productObj.name ||
                                t("consultations.noName")}
                            </h3>
                            {productObj.nameAr && (
                              <p className="text-sm text-gray-500">
                                {productObj.nameAr}
                              </p>
                            )}
                            <p className="text-sm text-gray-600 mt-1">
                              <span className="font-medium">
                                {t("consultations.requestedQuantity")}:
                              </span>{" "}
                              {product.quantity}{" "}
                              {productObj.unit || t("consultations.units")}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 md:w-64">
                          <Label className="text-sm whitespace-nowrap">
                            {t("consultations.unitPrice")}:
                          </Label>
                          <Input
                            type="number"
                            step="any"
                            min="0"
                            placeholder="0.00"
                            value={getProductPrice(productObj._id)}
                            onChange={(e) =>
                              handlePriceChange(productObj._id, e.target.value)
                            }
                            className="w-32"
                          />
                          <span className="text-sm text-gray-500">MRU</span>
                          {hasPrice && (
                            <Check className="w-5 h-5 text-green-600" />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {productPrices.length > 0 && (
              <p className="text-sm text-green-600 mt-3 font-medium">
                ✓ {productPrices.length} {t("consultations.productsWithPrices")}
              </p>
            )}
          </div>

          {/* Document Upload Section */}
          <div className="mb-6">
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">
              {t("consultations.offerDocuments")}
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

            {/* Uploaded Files */}
            {uploadedFiles.length > 0 && (
              <div className="mt-3 space-y-2">
                <p className="text-xs text-gray-500 font-medium">
                  {t("consultations.uploadedFiles")}
                </p>
                {uploadedFiles.map((file, idx) => (
                  <div
                    key={`uploaded-${idx}`}
                    className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg px-3 py-2"
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-green-600" />
                      <span className="text-sm text-gray-700 truncate max-w-[200px]">
                        {file.title}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeUploadedFile(idx)}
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
              disabled={
                isSubmitting ||
                isUploading ||
                !selectedFournisseur ||
                productPrices.length === 0
              }
              className="bg-[#335D03] hover:bg-[#2a4d02]"
            >
              {isSubmitting || isUploading
                ? t("common.loading")
                : t("consultations.submitOffer")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("consultations.addOfferTitle"),
})(AddOfferToConsultation);

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

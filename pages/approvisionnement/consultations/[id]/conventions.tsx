import { withAppLayout } from "@/components/layout/withAppLayout";
import { useConsultation } from "@/lib/api/hooks/useConsultations";
import { WORKFLOW_STATUS } from "@/constants/status";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "next-i18next";
import { useRouter } from "next/router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import {
  ArrowLeft,
  Building2,
  Package,
  FileSignature,
  Check,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";
import Loader from "@/components/layout/Loader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface FournisseurWithProducts {
  fournisseurId: string;
  fournisseurName: string;
  products: Array<{
    productId: string;
    productName: string;
    quantity: number;
    unit: string;
  }>;
  existingConvention?: any;
}

function CreateConventionsPage() {
  const router = useRouter();
  const { t } = useTranslation("common");
  const { id } = router.query;
  const queryClient = useQueryClient();

  const { data: consultation, isLoading } = useConsultation(id as string);

  // Fetch existing conventions for this consultation
  const { data: conventionsData } = useQuery({
    queryKey: ["conventions", "consultation", id],
    queryFn: async () => {
      const response = await axios.get(`/api/conventions?consultationId=${id}`);
      return response.data;
    },
    enabled: !!id,
  });

  const existingConventions = conventionsData?.data || [];

  // Form state for each fournisseur
  const [formData, setFormData] = useState<
    Record<
      string,
      {
        montantTotal: number;
        incoterms: string;
        joursAvantChargement: number;
        joursAvantReception: number;
        notes: string;
      }
    >
  >({});

  const createConventionMutation = useMutation({
    mutationFn: async (data: {
      consultationId: string;
      fournisseurId: string;
      montantTotal: number;
      incoterms: string;
      delais: { joursAvantChargement: number; joursAvantReception: number };
      notes?: string;
    }) => {
      const response = await axios.post("/api/conventions", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conventions"] });
      toast.success(t("conventions.createdSuccessfully"));
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || t("conventions.createError"),
      );
    },
  });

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

  const allowedStatuses = [
    WORKFLOW_STATUS.OFFERS_SELECTED,
    WORKFLOW_STATUS.CONVENTION_ADDED,
    WORKFLOW_STATUS.CONVENTION_SIGNED,
  ];
  if (!allowedStatuses.includes(workflowStatus)) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p className="text-orange-600 mb-4">
          {t("conventions.offersNotSelectedYet")}
        </p>
        <Button
          onClick={() => router.push(`/approvisionnement/consultations/${id}`)}
        >
          {t("common.back")}
        </Button>
      </div>
    );
  }

  // Group attributed products by fournisseur
  const fournisseursWithProducts: FournisseurWithProducts[] = [];
  const besoin =
    consultation.besoinsId && typeof consultation.besoinsId === "object"
      ? (consultation.besoinsId as any)
      : null;

  if (
    consultation.productAttributions &&
    Array.isArray(consultation.productAttributions)
  ) {
    const fournisseurMap = new Map<string, FournisseurWithProducts>();

    consultation.productAttributions.forEach((attr: any) => {
      const fournisseur =
        typeof attr.fournisseurId === "object" ? attr.fournisseurId : null;
      const product =
        typeof attr.productId === "object" ? attr.productId : null;

      if (!fournisseur || !product) return;

      const fournisseurId = fournisseur._id;

      // Find product quantity from besoin
      const besoinProduct = besoin?.products?.find((p: any) => {
        const pId = p.productId?._id || p.productId;
        return pId?.toString() === product._id?.toString();
      });

      if (!fournisseurMap.has(fournisseurId)) {
        const existingConv = existingConventions.find(
          (c: any) => c.fournisseurId?._id === fournisseurId,
        );
        fournisseurMap.set(fournisseurId, {
          fournisseurId,
          fournisseurName: fournisseur.name,
          products: [],
          existingConvention: existingConv,
        });
      }

      fournisseurMap.get(fournisseurId)?.products.push({
        productId: product._id,
        productName: product.nameFr || product.name,
        quantity: besoinProduct?.quantity || 0,
        unit: product.unit || "kg",
      });
    });

    fournisseursWithProducts.push(...fournisseurMap.values());
  }

  const handleInputChange = (
    fournisseurId: string,
    field: string,
    value: string | number,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [fournisseurId]: {
        ...prev[fournisseurId],
        montantTotal: prev[fournisseurId]?.montantTotal || 0,
        incoterms: prev[fournisseurId]?.incoterms || "FOB",
        joursAvantChargement: prev[fournisseurId]?.joursAvantChargement || 30,
        joursAvantReception: prev[fournisseurId]?.joursAvantReception || 60,
        notes: prev[fournisseurId]?.notes || "",
        [field]: value,
      },
    }));
  };

  const handleCreateConvention = async (
    fournisseur: FournisseurWithProducts,
  ) => {
    const data = formData[fournisseur.fournisseurId];

    if (!data?.montantTotal || data.montantTotal <= 0) {
      toast.error(t("conventions.amountRequired"));
      return;
    }

    await createConventionMutation.mutateAsync({
      consultationId: id as string,
      fournisseurId: fournisseur.fournisseurId,
      montantTotal: data.montantTotal,
      incoterms: data.incoterms || "FOB",
      delais: {
        joursAvantChargement: data.joursAvantChargement || 30,
        joursAvantReception: data.joursAvantReception || 60,
      },
      notes: data.notes,
    });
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
          {t("common.back")}
        </Button>
      </div>

      {/* Page Title */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] px-6 py-4">
          <h1 className="text-xl font-semibold text-white flex items-center gap-2">
            <FileSignature className="w-6 h-6" />
            {t("conventions.createConventions")}
          </h1>
          <p className="text-white/80 text-sm mt-1">
            {t("conventions.createConventionsDescription")}
          </p>
        </div>

        <div className="p-6">
          {fournisseursWithProducts.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">{t("conventions.noAttributions")}</p>
            </div>
          ) : (
            <div className="space-y-6">
              {fournisseursWithProducts.map((fournisseur) => (
                <div
                  key={fournisseur.fournisseurId}
                  className="border border-gray-200 rounded-lg overflow-hidden"
                >
                  {/* Fournisseur Header */}
                  <div className="bg-gray-50 px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="bg-[#2E7D32] rounded-full p-2">
                        <Building2 className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {fournisseur.fournisseurName}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {fournisseur.products.length}{" "}
                          {t("conventions.productsAttributed")}
                        </p>
                      </div>
                    </div>
                    {fournisseur.existingConvention && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                        <Check className="w-4 h-4 mr-1" />
                        {t("conventions.conventionCreated")}
                      </span>
                    )}
                  </div>

                  {/* Products List */}
                  <div className="p-4 border-b border-gray-200">
                    <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                      <Package className="w-4 h-4" />
                      {t("conventions.attributedProducts")}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {fournisseur.products.map((product, idx) => (
                        <div
                          key={idx}
                          className="bg-blue-50 rounded-lg p-3 flex items-center gap-3"
                        >
                          <Package className="w-5 h-5 text-blue-600" />
                          <div>
                            <p className="font-medium text-gray-900">
                              {product.productName}
                            </p>
                            <p className="text-sm text-gray-600">
                              {product.quantity.toLocaleString()} {product.unit}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Convention Form */}
                  {!fournisseur.existingConvention && (
                    <div className="p-4 bg-white">
                      <h4 className="text-sm font-medium text-gray-700 mb-4">
                        {t("conventions.conventionDetails")}
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                          <Label
                            htmlFor={`montant-${fournisseur.fournisseurId}`}
                          >
                            {t("conventions.totalAmount")} (MRU) *
                          </Label>
                          <Input
                            id={`montant-${fournisseur.fournisseurId}`}
                            type="number"
                            placeholder="0"
                            value={
                              formData[fournisseur.fournisseurId]
                                ?.montantTotal || ""
                            }
                            onChange={(e) =>
                              handleInputChange(
                                fournisseur.fournisseurId,
                                "montantTotal",
                                Number(e.target.value),
                              )
                            }
                          />
                        </div>
                        <div>
                          <Label
                            htmlFor={`incoterms-${fournisseur.fournisseurId}`}
                          >
                            {t("conventions.incoterms")}
                          </Label>
                          <select
                            id={`incoterms-${fournisseur.fournisseurId}`}
                            className="w-full h-10 px-3 py-2 border border-gray-300 rounded-md text-sm"
                            value={
                              formData[fournisseur.fournisseurId]?.incoterms ||
                              "FOB"
                            }
                            onChange={(e) =>
                              handleInputChange(
                                fournisseur.fournisseurId,
                                "incoterms",
                                e.target.value,
                              )
                            }
                          >
                            <option value="FOB">FOB</option>
                            <option value="CIF">CIF</option>
                            <option value="CFR">CFR</option>
                            <option value="EXW">EXW</option>
                            <option value="DDP">DDP</option>
                          </select>
                        </div>
                        <div>
                          <Label
                            htmlFor={`chargement-${fournisseur.fournisseurId}`}
                          >
                            {t("conventions.daysBeforeLoading")}
                          </Label>
                          <Input
                            id={`chargement-${fournisseur.fournisseurId}`}
                            type="number"
                            placeholder="30"
                            value={
                              formData[fournisseur.fournisseurId]
                                ?.joursAvantChargement || 30
                            }
                            onChange={(e) =>
                              handleInputChange(
                                fournisseur.fournisseurId,
                                "joursAvantChargement",
                                Number(e.target.value),
                              )
                            }
                          />
                        </div>
                        <div>
                          <Label
                            htmlFor={`reception-${fournisseur.fournisseurId}`}
                          >
                            {t("conventions.daysBeforeReception")}
                          </Label>
                          <Input
                            id={`reception-${fournisseur.fournisseurId}`}
                            type="number"
                            placeholder="60"
                            value={
                              formData[fournisseur.fournisseurId]
                                ?.joursAvantReception || 60
                            }
                            onChange={(e) =>
                              handleInputChange(
                                fournisseur.fournisseurId,
                                "joursAvantReception",
                                Number(e.target.value),
                              )
                            }
                          />
                        </div>
                      </div>
                      <div className="mt-4">
                        <Label htmlFor={`notes-${fournisseur.fournisseurId}`}>
                          {t("conventions.notes")}
                        </Label>
                        <textarea
                          id={`notes-${fournisseur.fournisseurId}`}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                          rows={2}
                          placeholder={t("conventions.notesPlaceholder")}
                          value={
                            formData[fournisseur.fournisseurId]?.notes || ""
                          }
                          onChange={(e) =>
                            handleInputChange(
                              fournisseur.fournisseurId,
                              "notes",
                              e.target.value,
                            )
                          }
                        />
                      </div>
                      <div className="mt-4 flex justify-end">
                        <Button
                          onClick={() => handleCreateConvention(fournisseur)}
                          disabled={createConventionMutation.isPending}
                          className="bg-[#2E7D32] hover:bg-[#1B5E20] flex items-center gap-2"
                        >
                          <Plus className="w-4 h-4" />
                          {createConventionMutation.isPending
                            ? t("common.loading")
                            : t("conventions.createConvention")}
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* View Convention Link */}
                  {fournisseur.existingConvention && (
                    <div className="p-4 bg-green-50 flex justify-end">
                      <Button
                        variant="outline"
                        onClick={() =>
                          router.push(
                            `/approvisionnement/conventions/${fournisseur.existingConvention._id}`,
                          )
                        }
                        className="border-green-600 text-green-600 hover:bg-green-100"
                      >
                        {t("conventions.viewConvention")}
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export async function getServerSideProps(context: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(context.locale || "fr", ["common"])),
    },
  };
}

export default withAppLayout({
  headerTitle: (t) => t("conventions.createConventions"),
})(CreateConventionsPage);

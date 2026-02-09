import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "react-i18next";
import { useRouter } from "next/router";
import {
  useCampagnes,
  useCampagneBeneficiaires,
} from "@/lib/api/hooks/useCampagnes";
import { useEntrepots } from "@/lib/api/hooks/useEntrepots";
import { useEffect, useState, useMemo, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAutorisationAchat } from "@/lib/api/hooks/useAutorisationAchat";
import apiClient from "@/lib/api/client";
import { ChevronRight, AlertCircle, Warehouse } from "lucide-react";
import { FormBuilder } from "@/components/forms";
import type { FormConfig } from "@/components/forms/types";

function PayerBeneficiaire() {
  const { t } = useTranslation("common");
  const router = useRouter();
  const { id, campaignId } = router.query;

  const { data: campaignsData } = useCampagnes();
  const { data: beneficiairesData } = useCampagneBeneficiaires(
    campaignId as string,
  );
  const { data: entrepotsData } = useEntrepots();

  const [currentCampaign, setCurrentCampaign] = useState<any>(null);
  const [beneficiaire, setBeneficiaire] = useState<any>(null);
  const [selectedEntrepotId, setSelectedEntrepotId] = useState<string>("");
  const [quantities, setQuantities] = useState<{ [key: string]: number }>({});
  const [paymentType, setPaymentType] = useState<"CASH" | "OTHER">("CASH");
  const [paymentProof, setPaymentProof] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const paymentFormRef = useRef<any>(null);

  // Fetch available stock for each product in selected entrepot
  const productIds =
    beneficiaire?.productsAllocated?.map(
      (p: any) => p.productId?._id || p.productId,
    ) || [];

  const { data: stockAvailability, isLoading: isLoadingStock } = useQuery({
    queryKey: ["stock-availability", selectedEntrepotId, productIds],
    queryFn: async () => {
      if (!selectedEntrepotId || productIds.length === 0) return {};

      const availability: { [productId: string]: number } = {};

      // Fetch lots for each product
      await Promise.all(
        productIds.map(async (productId: string) => {
          try {
            const response = await apiClient.get("/stockage-logistique/lots", {
              params: { productId, entrepotId: selectedEntrepotId },
            });
            const lots = response.data || [];
            // Sum up all available quantities from lots
            availability[productId] = lots.reduce(
              (sum: number, lot: any) => sum + (lot.quantity || 0),
              0,
            );
          } catch {
            availability[productId] = 0;
          }
        }),
      );

      return availability;
    },
    enabled: !!selectedEntrepotId && productIds.length > 0,
  });

  useEffect(() => {
    // Prefer campaign from beneficiairesData (more reliable) over campaignsData list
    if (beneficiairesData?.campaign) {
      setCurrentCampaign(beneficiairesData.campaign);
    } else if (campaignsData?.data && campaignId) {
      const campaign = campaignsData.data.find(
        (c: any) => c._id === campaignId,
      );
      setCurrentCampaign(campaign);
    }
  }, [campaignsData, campaignId, beneficiairesData]);

  // Set default entrepot when data is loaded
  useEffect(() => {
    const entrepots = entrepotsData?.data;
    if (
      entrepots &&
      Array.isArray(entrepots) &&
      entrepots.length > 0 &&
      !selectedEntrepotId
    ) {
      setSelectedEntrepotId(String(entrepots[0]._id));
    }
  }, [entrepotsData, selectedEntrepotId]);

  useEffect(() => {
    if (beneficiairesData?.beneficiaires && id) {
      const found = beneficiairesData.beneficiaires.find(
        (b: any) => b._id === id,
      );
      setBeneficiaire(found);
    }
  }, [beneficiairesData, id]);

  const { data: autorisationData } = useAutorisationAchat(
    beneficiaire?.beneficiaireId?._id,
    campaignId as string,
  );

  const isValidated =
    autorisationData?.exists && autorisationData?.data?.isValidated;

  const getProductPricing = (productId: string) => {
    if (!currentCampaign?.settings) return null;

    return currentCampaign.settings.find((s: any) => {
      const settingProductId =
        s.productId?._id?.toString() || s.productId?.toString();
      const searchProductId = productId?.toString();
      return settingProductId === searchProductId;
    });
  };

  const pricingDetails = useMemo(() => {
    if (!beneficiaire?.productsAllocated || !currentCampaign?.settings)
      return [];

    return beneficiaire.productsAllocated.map((p: any) => {
      const productId = p.productId?._id || p.productId;
      const requestedQty = quantities[productId] || 0;
      const allocatedQty = p.quantity || 0;
      const availableStock = stockAvailability?.[productId] ?? 0;
      const pricing = getProductPricing(productId);

      const unitPrice = pricing?.unitPrice || 0;
      const subsidyRate = pricing?.subsidyRate || 0;
      // Convert subsidyRate from percentage (e.g., 10 = 10%) to decimal (0.10)
      const subsidyRateDecimal = subsidyRate / 100;
      const priceAfterSubsidy = unitPrice * (1 - subsidyRateDecimal);
      const totalPrice = priceAfterSubsidy * requestedQty;
      const isExceededAllocation = requestedQty > allocatedQty;
      const isExceededStock = requestedQty > availableStock;
      const isExceeded = isExceededAllocation || isExceededStock;
      const hasPricing = !!pricing;

      return {
        id: productId,
        name: p.productId?.name || "Produit",
        unit: p.productId?.unit || "Kg",
        requestedQty,
        allocatedQty,
        availableStock,
        unitPrice,
        subsidyRate,
        subsidyRateDecimal,
        priceAfterSubsidy,
        totalPrice,
        isExceeded,
        isExceededAllocation,
        isExceededStock,
        hasPricing,
      };
    });
  }, [beneficiaire, quantities, currentCampaign, stockAvailability]);

  const grandTotal = pricingDetails
    .filter((p: any) => !p.isExceeded && p.requestedQty > 0)
    .reduce((acc: number, curr: any) => acc + curr.totalPrice, 0);

  const hasErrors = pricingDetails.some(
    (p: any) => p.isExceeded && p.requestedQty > 0,
  );

  const hasMissingPricing = pricingDetails.some((p: any) => !p.hasPricing);

  // FormBuilder config for payment proof
  const paymentFormConfig: FormConfig = {
    numberCols: 1,
    groups: [
      {
        fields: [
          {
            name: "paymentProof",
            type: "file",
            accept: "image/*,application/pdf",
            label: "Preuve de paiement (document)",
            isRequired: false,
            resourceType: "payment-proof",
            subFolder: beneficiaire?._id || "",
            placeholder:
              "Cliquez pour télécharger un document (PDF, PNG, JPG - Max 5MB)",
          },
        ],
      },
    ],
    submitButtonText: "",
    hasResetButton: false,
    onSubmit: async (data: any) => {
      setPaymentProof(data.paymentProof);
    },
  };

  const handleSubmit = async () => {
    if (!isValidated) {
      return toast.error("Le bénéficiaire doit être validé avant l'achat.");
    }

    if (!selectedEntrepotId) {
      return toast.error("Veuillez sélectionner un entrepôt.");
    }

    const productsToSell = pricingDetails.filter(
      (p: any) => p.requestedQty > 0 && !p.isExceeded,
    );

    if (productsToSell.length === 0) {
      return toast.error("Veuillez saisir au moins une quantité valide.");
    }

    // Check for stock exceeded errors
    const stockErrors = pricingDetails.filter(
      (p: any) => p.isExceededStock && p.requestedQty > 0,
    );
    if (stockErrors.length > 0) {
      return toast.error(
        `Stock insuffisant pour: ${stockErrors.map((p: any) => p.name).join(", ")}. Veuillez réduire les quantités.`,
      );
    }

    // Check for allocation exceeded errors
    const allocationErrors = pricingDetails.filter(
      (p: any) => p.isExceededAllocation && p.requestedQty > 0,
    );
    if (allocationErrors.length > 0) {
      return toast.error(
        "Certaines quantités dépassent les allocations autorisées. Veuillez les corriger.",
      );
    }

    let finalPaymentProof = paymentProof;

    // For OTHER payment type, trigger FormBuilder submit to get uploaded file URL
    if (paymentType === "OTHER" && paymentFormRef.current) {
      try {
        console.log("Calling submitForm...");
        const formData = await paymentFormRef.current.submitForm();
        console.log("Form data received:", formData);
        if (formData && formData.paymentProof) {
          finalPaymentProof = formData.paymentProof;
          setPaymentProof(formData.paymentProof);
          console.log("Payment proof set:", finalPaymentProof);
        } else {
          console.error("No payment proof in form data");
          return toast.error(
            "Le document de preuve de paiement est obligatoire pour les paiements non-espèces.",
          );
        }
      } catch (error) {
        console.error("Error submitting form:", error);
        return toast.error(
          "Veuillez télécharger un document de preuve de paiement.",
        );
      }
    }

    // Validate document proof is required for non-cash payments
    if (paymentType === "OTHER" && !finalPaymentProof) {
      return toast.error(
        "Le document de preuve de paiement est obligatoire pour les paiements non-espèces.",
      );
    }

    // Validate entrepot is selected
    if (!selectedEntrepotId) {
      return toast.error("Veuillez sélectionner un entrepôt pour la vente.");
    }

    setIsSubmitting(true);
    try {
      const saleData = {
        autorisationAchatId: autorisationData.data._id,
        beneficiaireCampaignId: beneficiaire._id,
        campaignId,
        entrepotId: selectedEntrepotId,
        soldProducts: productsToSell.map((p: any) => ({
          productId: p.id,
          quantity: p.requestedQty,
          unitPrice: p.unitPrice,
          subsidyRate: p.subsidyRate,
        })),
        totalAmount: grandTotal,
        paymentMode: paymentType === "CASH" ? "CASH" : "OTHER",
        paymentProof:
          paymentType === "CASH" ? "CASH_PAYMENT" : finalPaymentProof,
      };

      await toast.promise(apiClient.post("/sales", saleData), {
        loading: "Enregistrement de la vente en cours...",
        success: "Vente enregistrée avec succès!",
        error: "Erreur lors de l'enregistrement de la vente",
      });

      setTimeout(() => {
        router.push("/commercialisation/liste");
      }, 1000);
    } catch (error: any) {
      console.error("Error creating sale:", error);
      toast.error(
        error.response?.data?.message ||
          "Erreur lors de l'enregistrement de la vente",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!beneficiaire || !currentCampaign) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Warning for missing pricing */}
        {hasMissingPricing && (
          <div className="bg-orange-50 border-l-4 border-orange-500 p-4 rounded-lg">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-orange-900 mb-1">
                  ⚠️ Prix manquants dans la campagne
                </h3>
                <p className="text-sm text-orange-800">
                  Certains produits alloués à ce bénéficiaire n'ont pas de
                  tarification configurée dans cette campagne. Veuillez ajouter
                  les paramètres de prix pour ces produits dans la configuration
                  de la campagne "{currentCampaign?.name}".
                </p>
                <div className="mt-2 text-xs text-orange-700">
                  Produits sans prix:{" "}
                  {pricingDetails
                    .filter((p: any) => !p.hasPricing)
                    .map((p: any) => p.name)
                    .join(", ")}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- SECTION 1: BENEFICIARY INFO --- */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-4 border-b border-gray-200">
            Informations du bénéficiaire
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Prénom
              </span>
              <p className="text-base font-bold text-gray-900">
                {beneficiaire?.beneficiaireId?.firstName || "-"}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Nom
              </span>
              <p className="text-base font-bold text-gray-900">
                {beneficiaire?.beneficiaireId?.lastName || "-"}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                NNI
              </span>
              <p className="text-base font-bold text-gray-900">
                {beneficiaire?.beneficiaireId?.nni || "-"}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Téléphone
              </span>
              <p className="text-base font-bold text-gray-900">
                {beneficiaire?.telephone ||
                  beneficiaire?.beneficiaireId?.phoneNumber ||
                  "-"}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Campagne
              </span>
              <p className="text-base font-bold text-gray-900">
                {currentCampaign.name}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Statut
              </span>
              <p>
                {isValidated ? (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">
                    ✓ Validé
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-700 rounded text-xs font-medium">
                    En attente
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* --- SECTION 2: TWO-COLUMN LAYOUT --- */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* LEFT COLUMN: Product Selection & Payment */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 h-full">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-4 border-b border-gray-200">
              Sélection des produits et paiement
            </h2>

            {/* Entrepot Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <span className="flex items-center gap-2">
                  <Warehouse className="w-4 h-4" />
                  Entrepôt source
                </span>
              </label>
              <select
                value={selectedEntrepotId}
                onChange={(e) => setSelectedEntrepotId(e.target.value)}
                disabled={!isValidated}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none disabled:bg-gray-100 disabled:cursor-not-allowed">
                <option value="">Sélectionner un entrepôt...</option>
                {entrepotsData?.data?.map((entrepot: any) => (
                  <option key={entrepot._id} value={entrepot._id}>
                    {entrepot.name} - {entrepot.location}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Les produits seront prélevés des lots de cet entrepôt (FIFO -
                plus anciens d&apos;abord)
              </p>
            </div>

            {/* Product Inputs */}
            <div className="space-y-4 mb-8">
              {isLoadingStock && selectedEntrepotId && (
                <div className="text-sm text-gray-500 flex items-center gap-2">
                  <div className="animate-spin h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full"></div>
                  Chargement des stocks disponibles...
                </div>
              )}
              {beneficiaire?.productsAllocated?.map((p: any) => {
                const productId = p.productId?._id || p.productId;
                const requestedQty = quantities[productId] || 0;
                const availableStock = stockAvailability?.[productId] ?? 0;
                const maxAllowed = Math.min(p.quantity, availableStock);
                const isExceededAllocation = requestedQty > p.quantity;
                const isExceededStock = requestedQty > availableStock;
                const hasError =
                  (isExceededAllocation || isExceededStock) && requestedQty > 0;
                const pricing = getProductPricing(productId);

                return (
                  <div
                    key={productId}
                    className={`border rounded-lg p-3 transition-all ${
                      hasError
                        ? "border-red-300 bg-red-50"
                        : "border-gray-300 hover:border-blue-400"
                    }`}>
                    <div className="flex justify-between items-start mb-2">
                      <label className="block text-sm font-semibold text-gray-800">
                        {p.productId?.name}
                      </label>
                      <div className="text-right text-xs">
                        <span className="text-gray-500">Allocation: </span>
                        <span className="font-medium">{p.quantity}</span>
                        <span className="mx-2">|</span>
                        <span
                          className={
                            availableStock > 0
                              ? "text-green-600"
                              : "text-red-600"
                          }>
                          Stock: {availableStock}
                        </span>
                      </div>
                    </div>
                    {!pricing && (
                      <div className="mb-2 px-2 py-1 bg-orange-50 border border-orange-200 rounded text-xs text-orange-700">
                        ⚠️ Prix non configuré
                      </div>
                    )}
                    {availableStock === 0 &&
                      selectedEntrepotId &&
                      !isLoadingStock && (
                        <div className="mb-2 px-2 py-1 bg-red-50 border border-red-200 rounded text-xs text-red-700">
                          ⚠️ Aucun stock disponible dans cet entrepôt
                        </div>
                      )}
                    <input
                      type="number"
                      placeholder="0"
                      min="0"
                      max={maxAllowed}
                      value={quantities[productId] || ""}
                      onChange={(e) =>
                        setQuantities({
                          ...quantities,
                          [productId]: Number(e.target.value),
                        })
                      }
                      className={`w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${
                        hasError
                          ? "border-red-500 bg-red-50"
                          : "border-gray-300"
                      }`}
                      disabled={!isValidated || availableStock === 0}
                    />
                    {isExceededAllocation && requestedQty > 0 && (
                      <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        Dépasse l&apos;allocation ({p.quantity} max)
                      </p>
                    )}
                    {isExceededStock &&
                      !isExceededAllocation &&
                      requestedQty > 0 && (
                        <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          Dépasse le stock disponible ({availableStock} unités
                          en stock)
                        </p>
                      )}
                  </div>
                );
              })}
            </div>

            {/* Payment Type */}
            <div className="border-t pt-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Type de paiement
              </label>
              <div className="grid grid-cols-2 gap-2 mb-4">
                <button
                  type="button"
                  onClick={() => setPaymentType("CASH")}
                  disabled={!isValidated}
                  className={`p-3 rounded-lg border-2 font-medium text-sm transition-all ${
                    paymentType === "CASH"
                      ? "border-green-500 bg-green-50 text-green-700"
                      : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                  } disabled:opacity-50`}>
                  💵 Espèces
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentType("OTHER")}
                  disabled={!isValidated}
                  className={`p-3 rounded-lg border-2 font-medium text-sm transition-all ${
                    paymentType === "OTHER"
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                  } disabled:opacity-50`}>
                  💳 Autre
                </button>
              </div>

              {paymentType === "OTHER" && (
                <div className="space-y-4">
                  <FormBuilder ref={paymentFormRef} {...paymentFormConfig} />
                </div>
              )}

              {paymentType === "CASH" && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-700 font-medium flex items-center gap-2">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    Paiement en espèces - Aucune preuve requise
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Order Summary */}
          {pricingDetails.filter((p: any) => p.requestedQty > 0).length > 0 && (
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl shadow-lg border-2 border-blue-200 p-8 lg:sticky lg:top-6 h-fit">
              <div className="space-y-3 mb-6">
                {pricingDetails
                  .filter((p: any) => p.requestedQty > 0)
                  .map((p: any) => (
                    <div
                      key={p.id}
                      className={`flex justify-between items-start py-3 border-b ${p.isExceeded ? "border-red-300 bg-red-50" : "border-gray-100"}`}>
                      <div className="flex-1">
                        <p
                          className={`font-medium text-sm ${p.isExceeded ? "text-red-700" : "text-gray-900"}`}>
                          {p.name} × {p.requestedQty}
                        </p>
                        {p.isExceeded && (
                          <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            Dépasse l&apos;allocation
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p
                          className={`font-bold ${p.isExceeded ? "text-red-700" : "text-gray-900"}`}>
                          {p.totalPrice.toFixed(2)} MRU
                        </p>
                      </div>
                    </div>
                  ))}
              </div>

              <div className="border-t-2 border-gray-200 pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold text-gray-700 uppercase">
                    Total à payer
                  </span>
                  <span className="text-2xl font-bold text-slate-900">
                    {grandTotal.toFixed(2)} MRU
                  </span>
                </div>
              </div>

              {isValidated && (
                <div className="mt-6 p-3 bg-green-50 text-green-800 rounded-lg flex items-center gap-2 text-xs font-medium border border-green-200">
                  <div className="w-4 h-4 rounded-full bg-green-600 flex items-center justify-center text-white text-[10px]">
                    ✓
                  </div>
                  Bénéficiaire validé et éligible
                </div>
              )}
            </div>
          )}
        </div>

        {/* --- SECTION 3: FOOTER ACTIONS --- */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 flex justify-between items-center gap-6">
          {hasErrors && (
            <div className="mr-auto px-4 py-2 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600" />
              <p className="text-xs text-red-700 font-medium">
                Corrigez les quantités qui dépassent les allocations
              </p>
            </div>
          )}
          {hasMissingPricing && (
            <div className="mr-auto px-4 py-2 bg-orange-50 border border-orange-200 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-orange-600" />
              <p className="text-xs text-orange-700 font-medium">
                Configuration de prix requise pour cette campagne
              </p>
            </div>
          )}
          <button
            onClick={() => router.back()}
            className="px-10 py-4 text-gray-400 font-bold hover:text-gray-600 transition-colors">
            Annuler
          </button>
          <button
            onClick={handleSubmit}
            disabled={
              isSubmitting || !isValidated || hasErrors || hasMissingPricing
            }
            className="px-12 py-4 bg-[#0F172A] text-white rounded-xl font-bold flex items-center gap-4 hover:bg-slate-800 disabled:opacity-30 shadow-xl shadow-slate-200 transition-all active:scale-95 disabled:cursor-not-allowed">
            {isSubmitting ? "Traitement..." : "Enregistrer la vente"}
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => "Enregistrer un paiement",
})(PayerBeneficiaire);

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

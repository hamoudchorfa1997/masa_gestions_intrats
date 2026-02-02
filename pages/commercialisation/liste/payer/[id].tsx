import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "react-i18next";
import { useRouter } from "next/router";
import {
  useCampagnes,
  useCampagneBeneficiaires,
} from "@/lib/api/hooks/useCampagnes";
import { useEffect, useState, useMemo } from "react";
import toast from "react-hot-toast";
import { useAutorisationAchat } from "@/lib/api/hooks/useAutorisationAchat";
import apiClient from "@/lib/api/client";
import { Image as ImageIcon, ChevronRight, AlertCircle } from "lucide-react";

function PayerBeneficiaire() {
  const { t } = useTranslation("common");
  const router = useRouter();
  const { id, campaignId } = router.query;

  const { data: campaignsData } = useCampagnes();
  const { data: beneficiairesData } = useCampagneBeneficiaires(
    campaignId as string,
  );

  const [currentCampaign, setCurrentCampaign] = useState<any>(null);
  const [beneficiaire, setBeneficiaire] = useState<any>(null);
  const [quantities, setQuantities] = useState<{ [key: string]: number }>({});
  const [paymentType, setPaymentType] = useState<"CASH" | "OTHER">("CASH");
  const [paymentMode, setPaymentMode] = useState<string>("BANK_TRANSFER");
  const [paymentProof, setPaymentProof] = useState<string>("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (campaignsData?.data && campaignId) {
      const campaign = campaignsData.data.find(
        (c: any) => c._id === campaignId,
      );
      setCurrentCampaign(campaign);
    }
  }, [campaignsData, campaignId]);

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
      const pricing = getProductPricing(productId);

      const unitPrice = pricing?.unitPrice || 0;
      const subsidyRate = pricing?.subsidyRate || 0;
      // Convert subsidyRate from percentage (e.g., 10 = 10%) to decimal (0.10)
      const subsidyRateDecimal = subsidyRate / 100;
      const priceAfterSubsidy = unitPrice * (1 - subsidyRateDecimal);
      const totalPrice = priceAfterSubsidy * requestedQty;
      const isExceeded = requestedQty > allocatedQty;
      const hasPricing = !!pricing;

      return {
        id: productId,
        name: p.productId?.name || "Produit",
        unit: p.productId?.unit || "Kg",
        requestedQty,
        allocatedQty,
        unitPrice,
        subsidyRate,
        subsidyRateDecimal,
        priceAfterSubsidy,
        totalPrice,
        isExceeded,
        hasPricing,
      };
    });
  }, [beneficiaire, quantities, currentCampaign]);

  const grandTotal = pricingDetails
    .filter((p) => !p.isExceeded && p.requestedQty > 0)
    .reduce((acc, curr) => acc + curr.totalPrice, 0);

  const hasErrors = pricingDetails.some(
    (p) => p.isExceeded && p.requestedQty > 0,
  );

  const hasMissingPricing = pricingDetails.some((p) => !p.hasPricing);

  const handleSubmit = async () => {
    if (!isValidated) {
      return toast.error("Le bénéficiaire doit être validé avant l'achat.");
    }

    const productsToSell = pricingDetails.filter(
      (p) => p.requestedQty > 0 && !p.isExceeded,
    );

    if (productsToSell.length === 0) {
      return toast.error("Veuillez saisir au moins une quantité valide.");
    }

    if (hasErrors) {
      return toast.error(
        "Certaines quantités dépassent les allocations autorisées. Veuillez les corriger.",
      );
    }

    // Validate document proof is required for non-cash payments
    if (paymentType === "OTHER" && !proofFile) {
      return toast.error(
        "Le document de preuve de paiement est obligatoire pour les paiements non-espèces.",
      );
    }

    setIsSubmitting(true);
    try {
      const saleData = {
        autorisationAchatId: autorisationData.data._id,
        beneficiaireCampaignId: beneficiaire._id,
        campaignId,
        soldProducts: productsToSell.map((p) => ({
          productId: p.id,
          quantity: p.requestedQty,
          unitPrice: p.unitPrice,
          subsidyRate: p.subsidyRate,
        })),
        totalAmount: grandTotal,
        paymentMode: paymentType === "CASH" ? "CASH" : paymentMode,
        paymentProof: paymentType === "CASH" ? "CASH_PAYMENT" : paymentProof,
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
                    .filter((p) => !p.hasPricing)
                    .map((p) => p.name)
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

            {/* Product Inputs */}
            <div className="space-y-4 mb-8">
              {beneficiaire?.productsAllocated?.map((p: any) => {
                const productId = p.productId?._id || p.productId;
                const requestedQty = quantities[productId] || 0;
                const isExceeded = requestedQty > p.quantity;
                const pricing = getProductPricing(productId);

                return (
                  <div
                    key={productId}
                    className="border border-gray-300 rounded-lg p-3 hover:border-blue-400 transition-all"
                  >
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      {p.productId?.name}
                      <span className="text-gray-400 font-normal ml-2 text-xs">
                        (Max {p.quantity})
                      </span>
                    </label>
                    {!pricing && (
                      <div className="mb-2 px-2 py-1 bg-orange-50 border border-orange-200 rounded text-xs text-orange-700">
                        ⚠️ Prix non configuré
                      </div>
                    )}
                    <input
                      type="number"
                      placeholder="0"
                      min="0"
                      max={p.quantity}
                      value={quantities[productId] || ""}
                      onChange={(e) =>
                        setQuantities({
                          ...quantities,
                          [productId]: Number(e.target.value),
                        })
                      }
                      className={`w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${
                        isExceeded && requestedQty > 0
                          ? "border-red-500 bg-red-50"
                          : "border-gray-300"
                      }`}
                      disabled={!isValidated}
                    />
                    {isExceeded && requestedQty > 0 && (
                      <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        Dépasse l&apos;allocation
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
                  } disabled:opacity-50`}
                >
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
                  } disabled:opacity-50`}
                >
                  💳 Autre
                </button>
              </div>

              {paymentType === "OTHER" && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Mode de paiement
                    </label>
                    <select
                      value={paymentMode}
                      onChange={(e) => setPaymentMode(e.target.value)}
                      className="w-full p-3 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      disabled={!isValidated}
                    >
                      <option value="BANKILY">Bankily</option>
                      <option value="SEDAD">Sedad</option>
                      <option value="MASRVI">Masrvi</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Preuve de paiement (document){" "}
                      <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={(e) =>
                        setProofFile(e.target.files?.[0] || null)
                      }
                      className="hidden"
                      id="proof-file-upload"
                      disabled={!isValidated}
                    />
                    <label
                      htmlFor="proof-file-upload"
                      className={`block w-full p-4 border-2 border-dashed rounded-lg text-center cursor-pointer transition-all ${
                        proofFile
                          ? "border-green-500 bg-green-50"
                          : "border-gray-300 bg-gray-50 hover:border-blue-400 hover:bg-blue-50"
                      } ${!isValidated ? "opacity-50 cursor-not-allowed" : ""}`}
                    >
                      {proofFile ? (
                        <div className="flex items-center justify-center gap-2 text-green-700 font-medium text-sm">
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                          {proofFile.name}
                        </div>
                      ) : (
                        <div className="text-gray-600">
                          <ImageIcon className="w-6 h-6 mx-auto mb-1 text-gray-400" />
                          <p className="text-sm font-medium">
                            Cliquez pour télécharger
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            PDF, PNG, JPG (Max 5MB)
                          </p>
                        </div>
                      )}
                    </label>
                  </div>
                </div>
              )}

              {paymentType === "CASH" && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-700 font-medium flex items-center gap-2">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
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
          {pricingDetails.filter((p) => p.requestedQty > 0).length > 0 && (
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl shadow-lg border-2 border-blue-200 p-8 lg:sticky lg:top-6 h-fit">
              <div className="space-y-3 mb-6">
                {pricingDetails
                  .filter((p) => p.requestedQty > 0)
                  .map((p) => (
                    <div
                      key={p.id}
                      className={`flex justify-between items-start py-3 border-b ${p.isExceeded ? "border-red-300 bg-red-50" : "border-gray-100"}`}
                    >
                      <div className="flex-1">
                        <p
                          className={`font-medium text-sm ${p.isExceeded ? "text-red-700" : "text-gray-900"}`}
                        >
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
                          className={`font-bold ${p.isExceeded ? "text-red-700" : "text-gray-900"}`}
                        >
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
            className="px-10 py-4 text-gray-400 font-bold hover:text-gray-600 transition-colors"
          >
            Annuler
          </button>
          <button
            onClick={handleSubmit}
            disabled={
              isSubmitting || !isValidated || hasErrors || hasMissingPricing
            }
            className="px-12 py-4 bg-[#0F172A] text-white rounded-xl font-bold flex items-center gap-4 hover:bg-slate-800 disabled:opacity-30 shadow-xl shadow-slate-200 transition-all active:scale-95 disabled:cursor-not-allowed"
          >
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

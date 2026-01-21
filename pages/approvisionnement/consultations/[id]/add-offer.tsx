import { withAppLayout } from "@/components/layout/withAppLayout";
import { useConsultation, useUpdateConsultation } from "@/lib/api/hooks/useConsultations";
import { useFournisseurs } from "@/lib/api/hooks/useFournisseurs";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import { useMemo, useState } from "react";
import { ArrowLeft, Plus, TrendingUp, DollarSign, FileCheck, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { FormBuilder } from "@/components/forms/FormBuilder";
import { FormFieldConfig } from "@/components/forms/types";

function AddOfferToConsultation() {
  const router = useRouter();
  const { id } = router.query;

  const { data: consultation, isLoading } = useConsultation(id as string);
  const { data: fournisseursData } = useFournisseurs({ limit: 100 });
  const updateConsultation = useUpdateConsultation();
  const [hasDocs, setHasDocs] = useState(false);
  const [techScore, setTechScore] = useState(0);
  const [finScore, setFinScore] = useState(0);

  const fournisseurOptions = useMemo(() => {
    return (
      fournisseursData?.data?.map((f: any) => ({
        label: f.name,
        value: f.name,
      })) || []
    );
  }, [fournisseursData]);

  const formFields: FormFieldConfig[] = useMemo(
    () => [
      {
        name: "fournisseurName",
        type: "select" as const,
        label: "Fournisseur",
        options: fournisseurOptions,
        isSearchable: true,
        isRequired: true,
        placeholder: "Sélectionner un fournisseur",
        validation: {
          isRequired: "Le fournisseur est requis",
        },
      },
      {
        name: "techScore",
        type: "number" as const,
        label: "Score Technique (%)",
        isRequired: true,
        placeholder: "0-100",
        validation: {
          isRequired: "Le score technique est requis",
          min: { value: 0, message: "Le score doit être entre 0 et 100" },
          max: { value: 100, message: "Le score doit être entre 0 et 100" },
        },
      },
      {
        name: "finScore",
        type: "number" as const,
        label: "Score Financier (%)",
        isRequired: true,
        placeholder: "0-100",
        validation: {
          isRequired: "Le score financier est requis",
          min: { value: 0, message: "Le score doit être entre 0 et 100" },
          max: { value: 100, message: "Le score doit être entre 0 et 100" },
        },
      },
    ],
    [fournisseurOptions]
  );

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p>Chargement...</p>
      </div>
    );
  }

  if (!consultation) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p className="text-red-600 mb-4">Consultation non trouvée</p>
        <Button onClick={() => router.push("/approvisionnement/consultations")}>
          Retour aux consultations
        </Button>
      </div>
    );
  }

  if (consultation.status !== "OPEN") {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p className="text-orange-600 mb-4">
          Cette consultation n'est pas ouverte. Vous ne pouvez pas ajouter d'offres.
        </p>
        <Button onClick={() => router.push("/approvisionnement/consultations")}>
          Retour aux consultations
        </Button>
      </div>
    );
  }

  const handleFormSubmit = async (data: any) => {
    try {
      const newOffer = {
        fournisseurName: data.fournisseurName,
        techScore: Number(data.techScore),
        finScore: Number(data.finScore),
        hasDocs: hasDocs,
      };

      // Add the new offer to existing offers
      const updatedOffers = [...(consultation.offers || []), newOffer];

      await updateConsultation.mutateAsync({
        id: id as string,
        data: { offers: updatedOffers },
      });

      toast({
        title: "Succès",
        description: "Offre ajoutée avec succès",
      });

      router.push(`/approvisionnement/consultations/${id}`);
    } catch (error: any) {
      console.error("Error adding offer:", error);
      toast({
        title: "Erreur",
        description:
          error.response?.data?.message ||
          "Erreur lors de l'ajout de l'offre",
        variant: "destructive",
      });
    }
  };

  const handleCancel = () => {
    router.back();
  };

  const totalScore = techScore && finScore ? Math.round((techScore + finScore) / 2) : 0;

  const besoin =
    consultation.besoinsId && typeof consultation.besoinsId === "object"
      ? (consultation.besoinsId as any)
      : null;

  const campaign =
    besoin?.campaignId && typeof besoin.campaignId === "object"
      ? (besoin.campaignId as any)
      : null;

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
          Retour
        </Button>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100">
        <div className="p-6">
          {/* Consultation Info */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h2 className="text-sm font-semibold text-gray-700 mb-3">
              Informations de la Consultation
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-gray-600">Campagne:</span>
                <span className="ml-2 font-medium text-gray-900">
                  {campaign?.name || "N/A"}
                </span>
              </div>
              <div>
                <span className="text-gray-600">Statut:</span>
                <span className="ml-2 px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs font-medium">
                  {consultation.status}
                </span>
              </div>
              <div>
                <span className="text-gray-600">Offres actuelles:</span>
                <span className="ml-2 font-medium text-gray-900">
                  {consultation.offers?.length || 0}
                </span>
              </div>
            </div>
          </div>

          {/* Existing Offers */}
          {consultation.offers && consultation.offers.length > 0 && (
            <div className="mb-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-3">
                Offres Existantes
              </h2>
              <div className="space-y-2">
                {consultation.offers.map((offer: any, index: number) => (
                  <div
                    key={index}
                    className="p-3 bg-blue-50 rounded-lg border border-blue-200"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-blue-900">
                        {offer.fournisseurName}
                      </span>
                      <div className="flex gap-3 text-sm">
                        <span className="text-blue-700">
                          Tech: {offer.techScore}%
                        </span>
                        <span className="text-blue-700">
                          Fin: {offer.finScore}%
                        </span>
                        {offer.hasDocs && (
                          <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs">
                            Docs ✓
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Form */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Form */}
            <div className="lg:col-span-2">
              <div className="p-6 bg-white rounded-lg border border-gray-200 shadow-sm">
                <div className="space-y-6">
                  {/* Documents Checkbox */}
                  <div className="pt-2">
                    <label className="flex items-start gap-3 cursor-pointer select-none group p-4 rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="relative mt-0.5">
                        <input
                          type="checkbox"
                          checked={hasDocs}
                          onChange={(e) => setHasDocs(e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-6 h-6 border-2 border-gray-300 rounded peer-checked:border-[#2E7D32] peer-checked:bg-[#2E7D32] transition-all flex items-center justify-center group-hover:border-[#2E7D32]">
                          {hasDocs && (
                            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <FileCheck className={`w-4 h-4 ${hasDocs ? 'text-[#2E7D32]' : 'text-gray-400'}`} />
                          <span className="text-sm font-medium text-gray-900">
                            Documents Fournis
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          Cochez si le fournisseur a fourni tous les documents requis
                        </p>
                      </div>
                    </label>
                  </div>

                  <FormBuilder
                    fields={formFields}
                    onSubmit={handleFormSubmit}
                    submitButtonText="Ajouter l'offre"
                    cancelButtonText="Annuler"
                    onCancel={handleCancel}
                    className="space-y-5"
                    onChange={(fieldName, value) => {
                      if (fieldName === "techScore") setTechScore(Number(value));
                      if (fieldName === "finScore") setFinScore(Number(value));
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Right Column - Score Preview */}
            <div className="lg:col-span-1">
              <div className="sticky top-4 space-y-4">
                {/* Score Preview Card */}
                <div className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200 shadow-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <Award className="w-5 h-5 text-blue-600" />
                    <h3 className="text-sm font-semibold text-blue-900">
                      Aperçu des Scores
                    </h3>
                  </div>

                  {/* Technical Score */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-blue-600" />
                        <span className="text-xs font-medium text-blue-900">
                          Score Technique
                        </span>
                      </div>
                      <span className="text-sm font-bold text-blue-900">
                        {techScore}%
                      </span>
                    </div>
                    <div className="w-full bg-blue-200 rounded-full h-3">
                      <div
                        className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                        style={{ width: `${techScore}%` }}
                      />
                    </div>
                  </div>

                  {/* Financial Score */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-green-600" />
                        <span className="text-xs font-medium text-blue-900">
                          Score Financier
                        </span>
                      </div>
                      <span className="text-sm font-bold text-blue-900">
                        {finScore}%
                      </span>
                    </div>
                    <div className="w-full bg-green-200 rounded-full h-3">
                      <div
                        className="bg-green-600 h-3 rounded-full transition-all duration-300"
                        style={{ width: `${finScore}%` }}
                      />
                    </div>
                  </div>

                  {/* Total Score */}
                  <div className="pt-4 border-t border-blue-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-blue-900">
                        Score Total
                      </span>
                      <span className={`text-2xl font-bold ${
                        totalScore >= 80 ? 'text-green-600' :
                        totalScore >= 60 ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                        {totalScore}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-4">
                      <div
                        className={`h-4 rounded-full transition-all duration-300 ${
                          totalScore >= 80 ? 'bg-green-500' :
                          totalScore >= 60 ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`}
                        style={{ width: `${totalScore}%` }}
                      />
                    </div>
                    {totalScore > 0 && (
                      <p className="text-xs text-blue-700 mt-2 text-center">
                        {totalScore >= 80 ? '✓ Excellent' :
                         totalScore >= 60 ? '⚠ Acceptable' :
                         '✗ Insuffisant'}
                      </p>
                    )}
                  </div>
                </div>

                {/* Info Card */}
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <h4 className="text-xs font-semibold text-gray-700 mb-2">
                    💡 Conseil
                  </h4>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Le score total est calculé comme la moyenne des scores technique et financier. 
                    Un score supérieur à 80% est considéré comme excellent.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: () => "Ajouter une Offre",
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

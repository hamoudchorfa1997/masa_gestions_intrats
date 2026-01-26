import { withAppLayout } from "@/components/layout/withAppLayout";
import { useConsultation, useUpdateConsultation } from "@/lib/api/hooks/useConsultations";
import { useFournisseurs } from "@/lib/api/hooks/useFournisseurs";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import { useMemo } from "react";
import { ArrowLeft } from "lucide-react";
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

  const fournisseurOptions = useMemo(() => {
    return (
      fournisseursData?.data?.map((f: any) => ({
        label: f.name,
        value: f._id,
      })) || []
    );
  }, [fournisseursData]);

  const formFields: FormFieldConfig[] = useMemo(
    () => [
      {
        name: "fournisseurId",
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
        name: "documents",
        type: "file" as const,
        label: "Documents de l'offre",
        isRequired: true,
        isMultiple: true,
        accept: ".pdf,.doc,.docx,.xls,.xlsx",
        maxSizeMB: 10,
        resourceType: "consultations",
        subFolder: id as string,
        validation: {
          isRequired: "Au moins un document est requis",
        },
      },
    ],
    [fournisseurOptions, id]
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
      // Ensure documents is always an array
      const documents = Array.isArray(data.documents)
        ? data.documents
        : data.documents ? [data.documents] : [];

      const newOffer = {
        fournisseurId: data.fournisseurId,
        documents: documents,
        isSelected: false,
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
            </div>
          </div>

          {/* Form */}
          <div className="max-w-xl">
            <div className="p-6 bg-gray-50/50 rounded-lg border border-gray-100">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">
                Nouvelle Offre
              </h2>
              <FormBuilder
                fields={formFields}
                onSubmit={handleFormSubmit}
                submitButtonText="Ajouter l'offre"
                className="space-y-5"
              />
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

import { withAppLayout } from "@/components/layout/withAppLayout";
import { useConsultation, useAttribuerConsultation } from "@/lib/api/hooks/useConsultations";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import { format } from "date-fns";
import { ArrowLeft, Calendar, Users, Clock, FileText, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AttribuerConsultationModal } from "@/components/forms/AttribuerConsultationModal";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

function ConsultationDetails() {
  const router = useRouter();
  const { id } = router.query;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { toast } = useToast();

  const { data: consultation, isLoading } = useConsultation(id as string);
  const attribuerMutation = useAttribuerConsultation();

  const handleConfirmAttribution = async (fournisseurId: string) => {
    if (id) {
      try {
        await attribuerMutation.mutateAsync({
          id: id as string,
          fournisseurId,
        });
        setIsModalOpen(false);
        toast({
          title: "Succès",
          description: "Consultation attribuée avec succès!",
        });
      } catch (error: any) {
        toast({
          title: "Erreur",
          description: error?.response?.data?.message || "Erreur lors de l'attribution de la consultation",
          variant: "destructive",
        });
      }
    }
  };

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
        <p>Consultation non trouvée</p>
      </div>
    );
  }

  const besoin =
    consultation.besoinsId && typeof consultation.besoinsId === "object"
      ? (consultation.besoinsId as any)
      : null;

  const campaign =
    besoin?.campaignId && typeof besoin.campaignId === "object"
      ? (besoin.campaignId as any)
      : null;

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<
      string,
      { bg: string; text: string; label: string }
    > = {
      OPEN: { bg: "bg-blue-100", text: "text-blue-800", label: "Ouvert" },
      CLOSED: { bg: "bg-green-100", text: "text-green-800", label: "Fermé" },
      CANCELLED: {
        bg: "bg-red-100",
        text: "text-red-800",
        label: "Annulé",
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
        {config.label}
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
          Retour
        </Button>
        <div className="flex items-center gap-3">
          {consultation.status === "OPEN" &&
           consultation.offers &&
           consultation.offers.length > 0 && (
            <Button
              onClick={() => setIsModalOpen(true)}
              className="bg-green-600 hover:bg-green-700 flex items-center gap-2"
            >
              <Award className="w-4 h-4" />
              Attribuer la consultation
            </Button>
          )}
          {getStatusBadge(consultation.status)}
        </div>
      </div>

      {/* Main Info Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] px-6 py-4">
          <h1 className="text-xl font-semibold text-white">
            Détails de la Consultation
          </h1>
        </div>

        <div className="p-6 space-y-6">
          {/* Campaign Information */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#2E7D32]" />
              Informations de la Campagne
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Campagne Agricole</p>
                <p className="font-semibold text-gray-900">
                  {campaign?.name || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Date de livraison</p>
                <p className="font-semibold text-gray-900">
                  {besoin?.deliveryDeadlineAt
                    ? format(new Date(besoin.deliveryDeadlineAt), "dd/MM/yyyy")
                    : "N/A"}
                </p>
              </div>
              {besoin?.justification && (
                <div className="md:col-span-2">
                  <p className="text-sm text-gray-600">Justification</p>
                  <p className="font-semibold text-gray-900">
                    {besoin.justification}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Consultation Dates */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#2E7D32]" />
              Dates de la Consultation
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <p className="text-sm font-medium text-blue-900">
                    Date de Lancement
                  </p>
                </div>
                <p className="text-lg font-semibold text-blue-900">
                  {consultation.launchDateAt
                    ? format(
                        new Date(consultation.launchDateAt),
                        "dd/MM/yyyy"
                      )
                    : "N/A"}
                </p>
              </div>

              <div className="bg-green-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-green-600" />
                  <p className="text-sm font-medium text-green-900">
                    Date d'Ouverture
                  </p>
                </div>
                <p className="text-lg font-semibold text-green-900">
                  {consultation.submissionOpeningDateAt
                    ? format(
                        new Date(consultation.submissionOpeningDateAt),
                        "dd/MM/yyyy"
                      )
                    : "N/A"}
                </p>
              </div>

              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-purple-600" />
                  <p className="text-sm font-medium text-purple-900">
                    Heure d'Ouverture
                  </p>
                </div>
                <p className="text-lg font-semibold text-purple-900">
                  {consultation.actualOpeningTimeAt
                    ? format(
                        new Date(consultation.actualOpeningTimeAt),
                        "HH:mm"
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
              Fournisseurs Invités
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
                  )
                )}
              </div>
            ) : (
              <p className="text-gray-500 italic">
                Aucun fournisseur invité
              </p>
            )}
          </div>

          {/* Products Table */}
          {besoin?.products && Array.isArray(besoin.products) && besoin.products.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Produits Demandés
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-[#2E7D32] text-white">
                      <th className="text-left px-4 py-3 text-sm font-medium">
                        Produit
                      </th>
                      <th className="text-left px-4 py-3 text-sm font-medium">
                        Quantité
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {besoin.products.map((product: any, index: number) => (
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
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Offers List */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">
                Offres Reçues
              </h2>
              {consultation.status === "OPEN" && (
                <Button
                  onClick={() =>
                    router.push(
                      `/approvisionnement/consultations/${consultation._id}/add-offer`
                    )
                  }
                  className="bg-[#2E7D32] hover:bg-[#1B5E20]"
                >
                  + Ajouter une offre
                </Button>
              )}
            </div>
            {consultation.offers &&
            Array.isArray(consultation.offers) &&
            consultation.offers.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gradient-to-r from-blue-600 to-blue-500 text-white">
                      <th className="text-left px-4 py-3 text-sm font-medium">
                        Fournisseur
                      </th>
                      <th className="text-left px-4 py-3 text-sm font-medium">
                        Statut
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {consultation.offers.map((offer: any, index: number) => {
                      const fournisseur = typeof offer.fournisseurId === "object" 
                        ? offer.fournisseurId 
                        : null;
                      return (
                        <tr
                          key={index}
                          className={
                            index % 2 === 0 ? "bg-white" : "bg-gray-50"
                          }
                        >
                          <td className="px-4 py-3 text-sm font-medium text-gray-900 border-b border-gray-200">
                            {fournisseur?.name || "N/A"}
                          </td>
                          <td className="px-4 py-3 text-sm border-b border-gray-200">
                            {offer.isSelected ? (
                              <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                                ✓ Sélectionné
                              </span>
                            ) : (
                              <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                                En attente
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                <p className="text-gray-500 mb-4">
                  Aucune offre n'a encore été soumise pour cette consultation
                </p>
                {consultation.status === "OPEN" && (
                  <Button
                    onClick={() =>
                      router.push(
                        `/approvisionnement/consultations/${consultation._id}/add-offer`
                      )
                    }
                    className="bg-[#2E7D32] hover:bg-[#1B5E20]"
                  >
                    + Ajouter la première offre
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
        offers={consultation.offers || []}
        onConfirm={handleConfirmAttribution}
        isLoading={attribuerMutation.isPending}
      />
    </div>
  );
}

export default withAppLayout({
  headerTitle: () => "Détails de la Consultation",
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

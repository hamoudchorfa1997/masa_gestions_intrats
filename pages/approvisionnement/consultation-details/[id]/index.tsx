import { withAppLayout } from "@/components/layout/withAppLayout";
import { useBesoin, useUpdateBesoin } from "@/lib/api/hooks/useBesoins";
import { useFournisseurs } from "@/lib/api/hooks/useFournisseurs";
import { useCreateConsultation } from "@/lib/api/hooks/useConsultations";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import { useMemo } from "react";
import { format } from "date-fns";
import { FileText } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { FormBuilder } from "@/components/forms/FormBuilder";
import { FormFieldConfig } from "@/components/forms/types";
import { Button } from "@/components/ui/button";

function BesoinDetails() {
  const router = useRouter();
  const { id } = router.query;

  const { data: besoin, isLoading } = useBesoin(id as string);
  const { data: fournisseursData } = useFournisseurs({ limit: 100 });
  const createConsultation = useCreateConsultation();
  const updateBesoin = useUpdateBesoin();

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
        name: "dateLancement",
        type: "date" as const,
        label: "Date lancement",
        isRequired: true,
        placeholder: "Sélectionner une date",
        validation: {
          isRequired: "Veuillez sélectionner une date de lancement",
        },
      },
      {
        name: "fournisseursInvites",
        type: "select" as const,
        label: "Fournisseurs invités",
        options: fournisseurOptions,
        isMultiple: true,
        isSearchable: true,
        isRequired: true,
        validation: {
          isRequired: "Veuillez sélectionner au moins un fournisseur",
        },
      },
      {
        name: "dateOuverture",
        type: "date" as const,
        label: "Date d'ouverture",
        isRequired: true,
        placeholder: "Sélectionner une date",
        validation: {
          isRequired: "Veuillez sélectionner une date d'ouverture",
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

  if (!besoin) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p className="text-red-600 mb-4">Besoin non trouvé</p>
        <p className="text-sm text-gray-600 mb-4">
          ID recherché: {id}
        </p>
        <Button onClick={() => router.push("/approvisionnement/consultations")}>
          Retour aux consultations
        </Button>
      </div>
    );
  }

  const campaign =
    besoin.campaignId && typeof besoin.campaignId === "object"
      ? (besoin.campaignId as any)
      : null;

  const handleFormSubmit = async (data: any) => {
    try {
      // Update besoin status from CAAM_SENT to CAAM_APPROVED FIRST
      await updateBesoin.mutateAsync({
        id: id as string,
        data: { status: "CAAM_APPROVED" },
      });

      // Then create the consultation
      await createConsultation.mutateAsync({
        besoinsId: id as string,
        launchDateAt: new Date(data.dateLancement).toISOString(),
        submissionOpeningDateAt: new Date(data.dateOuverture).toISOString(),
        actualOpeningTimeAt: new Date(data.dateOuverture).toISOString(),
        invitedFournisseurs: data.fournisseursInvites,
      });

      toast({
        title: "Succès",
        description: "Consultation créée avec succès",
      });
      
      // Redirect to consultations page
      router.push("/approvisionnement/consultations");
    } catch (error: any) {
      console.error("Error creating consultation:", error);
      toast({
        title: "Erreur",
        description:
          error.response?.data?.message ||
          "Erreur lors de la création de la consultation",
        variant: "destructive",
      });
    }
  };

  return (
    <div>
      {/* Title - outside the card */}
      <h2 className="text-primary font-semibold text-lg mb-3">
        Nouvelle demande
      </h2>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex flex-col lg:flex-row">
          {/* Left Side - Campaign Info */}
          <div className="flex-1 relative">
            {/* NEW Badge - Slanted ribbon */}
            <div className="absolute -left-8 top-6 z-10">
              <div className="bg-[#de5b5b] text-white text-xs font-bold px-10 py-1 -rotate-45 shadow-md">
                NEW
              </div>
            </div>

            {/* Content */}
            <div className="pl-16 pr-6 py-6">
              {/* Campaign Info */}
              <div className="space-y-2 mb-6">
                <p className="text-gray-600 text-sm">
                  <span className="text-gray-500">Campagne Agricole</span>
                  <span className="mx-2">:</span>
                  <span className="font-semibold text-gray-800">
                    {campaign?.name || "N/A"}
                  </span>
                </p>
                <p className="text-gray-600 text-sm">
                  <span className="text-gray-500">Date de livraison</span>
                  <span className="mx-2">:</span>
                  <span className="font-semibold text-gray-800">
                    {format(new Date(besoin.deliveryDeadlineAt), "dd-MM-yyyy")}
                  </span>
                </p>
                <p className="text-gray-600 text-sm flex items-center">
                  <span className="text-gray-500">Justification</span>
                  <span className="mx-2">:</span>
                  <span className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-red-600" />
                    <span className="font-semibold text-gray-800">
                      {besoin.justification}
                    </span>
                  </span>
                </p>
              </div>

              {/* Products Table */}
              <div className="mt-6">
                <table className="w-full max-w-md">
                  <thead>
                    <tr className="bg-[#2E7D32] text-white">
                      <th className="text-left px-4 py-2.5 text-sm font-medium rounded-tl">
                        Produit
                      </th>
                      <th className="text-left px-4 py-2.5 text-sm font-medium rounded-tr">
                        Quantité
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {besoin.products?.map((product: any, index: number) => (
                      <tr
                        key={index}
                        className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                      >
                        <td className="px-4 py-3 text-sm text-gray-700">
                          {product.productId?.nameFr ||
                            product.productId?.name ||
                            "N/A"}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          {product.quantity.toLocaleString()}{" "}
                          {product.productId?.unit || ""}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Vertical Divider */}
          <div className="hidden lg:block w-px bg-gray-200" />

          {/* Right Side - Form */}
          <div className="lg:w-[400px] p-6 bg-gray-50/50">
            <h3 className="text-gray-700 font-medium mb-4">Lancer la consultation</h3>
            <FormBuilder
              fields={formFields}
              onSubmit={handleFormSubmit}
              submitButtonText="Enregistrer"
              className="space-y-5"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: () => "Détails de la demande",
})(BesoinDetails);

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

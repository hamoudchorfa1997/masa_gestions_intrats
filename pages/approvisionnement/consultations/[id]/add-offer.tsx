import { withAppLayout } from "@/components/layout/withAppLayout";
import {
  useConsultation,
  useUpdateConsultation,
} from "@/lib/api/hooks/useConsultations";
import { useFournisseurs } from "@/lib/api/hooks/useFournisseurs";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import { useMemo, useState } from "react";
import { ArrowLeft, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { FormBuilder } from "@/components/forms/FormBuilder";
import { FormFieldConfig } from "@/components/forms/types";

function AddOfferToConsultation() {
  const router = useRouter();
  const { id } = router.query;
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);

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
        name: "price",
        type: "number" as const,
        label: "Prix unitaire (optionnel)",
        placeholder: "Prix par unité",
        isRequired: false,
      },
      {
        name: "documents",
        type: "file" as const,
        label: "Documents de l'offre",
        isRequired: false,
        isMultiple: true,
        accept: ".pdf,.doc,.docx,.xls,.xlsx",
        maxSizeMB: 10,
        resourceType: "consultations",
        subFolder: id as string,
      },
    ],
    [fournisseurOptions, id],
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
          Cette consultation n'est pas ouverte. Vous ne pouvez pas ajouter
          d'offres.
        </p>
        <Button onClick={() => router.push("/approvisionnement/consultations")}>
          Retour aux consultations
        </Button>
      </div>
    );
  }

  const handleFormSubmit = async (data: any) => {
    try {
      if (selectedProducts.length === 0) {
        toast({
          title: "Erreur",
          description: "Veuillez sélectionner au moins un produit",
          variant: "destructive",
        });
        return;
      }

      // Ensure documents is always an array
      const documents = Array.isArray(data.documents)
        ? data.documents
        : data.documents
          ? [data.documents]
          : [];

      // Create product offers for each selected product
      const newProductOffers = selectedProducts.map((productId) => ({
        productId,
        fournisseurId: data.fournisseurId,
        price: data.price || null,
        documents: documents,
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
        title: "Succès",
        description:
          "Offres ajoutées avec succès pour les produits sélectionnés",
      });

      router.push(`/approvisionnement/consultations/${id}`);
    } catch (error: any) {
      toast({
        title: "Erreur",
        description:
          error.response?.data?.message || "Erreur lors de l'ajout de l'offre",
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

  const products = besoin?.products || [];

  const toggleProductSelection = (productId: string) => {
    setSelectedProducts((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => router.push(`/approvisionnement/consultations/${id}`)}
          className="flex items-center gap-2">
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

          {/* Product Selection */}
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-gray-700 mb-3">
              Sélectionner les produits pour votre offre
              <span className="text-red-500 ml-1">*</span>
            </h2>
            {products.length === 0 ? (
              <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-center">
                <p className="text-gray-500">
                  Aucun produit disponible pour cette consultation
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {products.map((product: any, index: number) => {
                  const productObj =
                    typeof product.productId === "object"
                      ? product.productId
                      : null;
                  if (!productObj) return null;

                  const isSelected = selectedProducts.includes(productObj._id);

                  return (
                    <div
                      key={productObj._id || index}
                      onClick={() => toggleProductSelection(productObj._id)}
                      className={`cursor-pointer p-4 rounded-lg border-2 transition-all ${
                        isSelected
                          ? "border-green-500 bg-green-50"
                          : "border-gray-200 bg-white hover:border-green-300"
                      }`}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-800 text-base">
                            {productObj.nameFr ||
                              productObj.name ||
                              "Produit sans nom"}
                          </h3>
                          {productObj.nameAr && (
                            <p className="text-sm text-gray-500 mt-0.5">
                              {productObj.nameAr}
                            </p>
                          )}
                          <div className="mt-2 space-y-1">
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">
                                Quantité demandée:
                              </span>{" "}
                              {product.quantity} {productObj.unit || "unités"}
                            </p>
                            {productObj.category && (
                              <p className="text-xs text-gray-500">
                                Catégorie: {productObj.category}
                              </p>
                            )}
                          </div>
                        </div>
                        {isSelected && (
                          <div className="flex-shrink-0 ml-3">
                            <div className="bg-green-600 text-white rounded-full p-1">
                              <Check className="w-4 h-4" />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {selectedProducts.length > 0 && (
              <p className="text-sm text-green-600 mt-2 font-medium">
                ✓ {selectedProducts.length} produit(s) sélectionné(s)
              </p>
            )}
          </div>

          {/* Form */}
          <div className="max-w-xl">
            <div className="p-6 bg-gray-50/50 rounded-lg border border-gray-100">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">
                Détails de l&apos;offre
              </h2>
              <FormBuilder
                fields={formFields}
                onSubmit={handleFormSubmit}
                submitButtonText="Soumettre l'offre"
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

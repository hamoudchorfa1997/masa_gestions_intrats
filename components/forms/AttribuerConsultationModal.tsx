import { Dialog } from "@/components/ui/dialog";
import { Award, FileText, X, Package } from "lucide-react";
import { useState } from "react";

interface ProductOffer {
  productId: string | { _id: string; nameFr: string };
  fournisseurId: {
    _id: string;
    name: string;
    email?: string;
  };
  price?: number;
  documents: string[];
  isSelected?: boolean;
}

interface Product {
  productId: {
    _id: string;
    nameFr: string;
    nameAr?: string;
  };
  quantity: number;
}

interface ProductAttribution {
  productId: string;
  fournisseurId: string;
  quantity: number;
  unitPrice: number;
}

interface AttribuerConsultationModalProps {
  isOpen: boolean;
  onClose: () => void;
  productOffers: ProductOffer[];
  products: Product[];
  onConfirm: (attributions: ProductAttribution[]) => void;
  isLoading?: boolean;
}

export function AttribuerConsultationModal({
  isOpen,
  onClose,
  productOffers,
  products,
  onConfirm,
  isLoading,
}: AttribuerConsultationModalProps) {
  const [attributions, setAttributions] = useState<ProductAttribution[]>([]);
  const [showConfirmation, setShowConfirmation] = useState(false);

  // Get suppliers who submitted offers for a specific product
  const getSuppliersForProduct = (productId: string) => {
    return productOffers
      .filter((offer) => {
        const offerProductId =
          typeof offer.productId === "object"
            ? offer.productId._id
            : offer.productId;
        return offerProductId === productId;
      })
      .map((offer) => ({
        fournisseur:
          typeof offer.fournisseurId === "object" ? offer.fournisseurId : null,
        price: offer.price,
        documents: offer.documents,
      }))
      .filter((item) => item.fournisseur !== null);
  };

  const handleProductSupplierSelect = (
    productId: string,
    fournisseurId: string,
  ) => {
    setAttributions((prev) => {
      const product = products.find((p) => {
        const pId =
          typeof p.productId === "object" ? p.productId._id : p.productId;
        return pId === productId;
      });

      const offer = productOffers.find((o) => {
        const oProductId =
          typeof o.productId === "object" ? o.productId._id : o.productId;
        const oFournisseurId =
          typeof o.fournisseurId === "object" ? o.fournisseurId._id : null;

        return oProductId === productId && oFournisseurId === fournisseurId;
      });

      if (!product) {
        console.error("Produit introuvable pour attribution");
        return prev;
      }

      if (offer?.price == null) {
        alert("Ce fournisseur n'a pas renseigné de prix pour ce produit");
        return prev;
      }

      const existing = prev.find((a) => a.productId === productId);

      const newAttribution = {
        productId,
        fournisseurId,
        quantity: product.quantity,
        unitPrice: offer.price,
      };

      if (existing) {
        return prev.map((a) =>
          a.productId === productId ? newAttribution : a,
        );
      }

      return [...prev, newAttribution];
    });
  };

  const handleSubmit = () => {
    // Check if all products have a supplier selected
    const allProductsHaveSupplier = products.every((product) =>
      attributions.some(
        (a) =>
          a.productId ===
          (typeof product.productId === "object"
            ? product.productId._id
            : product.productId),
      ),
    );

    if (!allProductsHaveSupplier) {
      alert("Veuillez sélectionner un fournisseur pour chaque produit");
      return;
    }

    setShowConfirmation(true);
  };

  const handleConfirm = () => {
    onConfirm(attributions);
  };

  const handleCancel = () => {
    setShowConfirmation(false);
  };

  const getSelectedSupplierForProduct = (productId: string) => {
    return attributions.find((a) => a.productId === productId)?.fournisseurId;
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black/50" onClick={onClose} />

        {/* Modal */}
        <div className="relative bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-hidden z-50">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800">
              Attribuer les Fournisseurs par Produit
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Content */}
          {!showConfirmation ? (
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
              {products && products.length > 0 ? (
                <div className="space-y-6">
                  <p className="text-sm text-gray-600 mb-4">
                    Sélectionnez le fournisseur pour chaque produit. Seuls les
                    fournisseurs ayant soumis une offre pour le produit sont
                    affichés.
                  </p>

                  {products.map((product, index) => {
                    const productObj =
                      typeof product.productId === "object"
                        ? product.productId
                        : null;

                    if (!productObj) return null;

                    const suppliers = getSuppliersForProduct(productObj._id);
                    const selectedSupplierId = getSelectedSupplierForProduct(
                      productObj._id,
                    );

                    return (
                      <div
                        key={productObj._id || index}
                        className="border border-gray-200 rounded-lg p-4 bg-gray-50"
                      >
                        <div className="flex items-center gap-3 mb-4">
                          <Package className="w-5 h-5 text-green-600" />
                          <div>
                            <h3 className="font-semibold text-lg text-gray-800">
                              {productObj.nameFr}
                            </h3>
                            <p className="text-sm text-gray-600">
                              Quantité: {product.quantity}
                            </p>
                          </div>
                        </div>

                        {suppliers.length > 0 ? (
                          <div className="ml-8 space-y-3">
                            <p className="text-sm text-gray-700 font-medium mb-2">
                              Choisir le fournisseur:
                            </p>
                            {suppliers.map((item, supplierIndex) => {
                              const fournisseur = item.fournisseur;
                              if (!fournisseur) return null;

                              const isSelected =
                                selectedSupplierId === fournisseur._id;

                              return (
                                <div
                                  key={fournisseur._id || supplierIndex}
                                  className={`border rounded-lg p-3 transition-all ${
                                    isSelected
                                      ? "border-green-500 bg-green-50"
                                      : "border-gray-200 bg-white hover:border-green-300"
                                  }`}
                                >
                                  <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                      <h4 className="font-medium text-gray-800">
                                        {fournisseur.name}
                                      </h4>
                                      {fournisseur.email && (
                                        <p className="text-xs text-gray-600">
                                          {fournisseur.email}
                                        </p>
                                      )}
                                      {item.price && (
                                        <p className="text-sm text-green-700 font-medium mt-1">
                                          Prix: {item.price.toLocaleString()}{" "}
                                          MRU
                                        </p>
                                      )}
                                    </div>

                                    <button
                                      onClick={() =>
                                        handleProductSupplierSelect(
                                          productObj._id,
                                          fournisseur._id,
                                        )
                                      }
                                      disabled={isLoading}
                                      className={`px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 ${
                                        isSelected
                                          ? "bg-green-600 text-white"
                                          : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                                      }`}
                                    >
                                      {isSelected
                                        ? "Sélectionné"
                                        : "Sélectionner"}
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="ml-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <p className="text-sm text-yellow-700">
                              Aucune offre reçue pour ce produit
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <div className="flex justify-end gap-3 pt-4 border-t">
                    <button
                      onClick={onClose}
                      disabled={isLoading}
                      className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium transition-colors disabled:opacity-50"
                    >
                      Annuler
                    </button>
                    <button
                      onClick={handleSubmit}
                      disabled={isLoading || attributions.length === 0}
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
                    >
                      <Award className="w-4 h-4" />
                      Attribuer les Fournisseurs
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-500">
                    {!products || products.length === 0
                      ? "Aucun produit disponible"
                      : "Aucune offre n'a été soumise pour cette consultation"}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="p-6">
              <div className="bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 rounded-xl p-6 mb-6 shadow-sm">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 bg-emerald-100 rounded-full p-2">
                    <svg
                      className="w-6 h-6 text-emerald-600"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-slate-800 mb-2">
                      Confirmation d&apos;Attribution
                    </h3>
                    <p className="text-slate-600 text-sm mb-4">
                      Vous êtes sur le point d&apos;attribuer les fournisseurs
                      sélectionnés pour chaque produit. Cette action finalisera
                      le processus de sélection des offres.
                    </p>
                    <div className="mt-4 bg-white rounded-lg p-4 border border-slate-200">
                      <p className="text-slate-700 text-sm font-medium mb-3">
                        Récapitulatif des attributions :
                      </p>
                      <ul className="space-y-2">
                        {products.map((product) => {
                          const productObj =
                            typeof product.productId === "object"
                              ? product.productId
                              : null;
                          if (!productObj) return null;

                          const attribution = attributions.find(
                            (a) => a.productId === productObj._id,
                          );
                          const offer = productOffers.find((o) => {
                            const offerProductId =
                              typeof o.productId === "object"
                                ? o.productId._id
                                : o.productId;
                            const fournisseur =
                              typeof o.fournisseurId === "object"
                                ? o.fournisseurId
                                : null;
                            return (
                              offerProductId === productObj._id &&
                              fournisseur?._id === attribution?.fournisseurId
                            );
                          });
                          const supplierName =
                            typeof offer?.fournisseurId === "object"
                              ? offer.fournisseurId.name
                              : "";

                          return (
                            <li key={productObj._id} className="flex items-center gap-2 text-sm">
                              <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                              <span className="text-slate-700">{productObj.nameFr}</span>
                              <span className="text-slate-400">→</span>
                              <span className="font-medium text-emerald-700">{supplierName}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                    <p className="text-slate-600 text-sm mt-4">
                      Souhaitez-vous confirmer ces attributions ?
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={handleCancel}
                  disabled={isLoading}
                  className="px-5 py-2.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-medium transition-colors disabled:opacity-50"
                >
                  Annuler
                </button>
                <button
                  onClick={handleConfirm}
                  disabled={isLoading}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2 shadow-sm"
                >
                  {isLoading ? (
                    <>
                      <svg
                        className="animate-spin h-4 w-4"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Attribution en cours...
                    </>
                  ) : (
                    <>
                      <Award className="w-4 h-4" />
                      Confirmer l'attribution
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Dialog>
  );
}

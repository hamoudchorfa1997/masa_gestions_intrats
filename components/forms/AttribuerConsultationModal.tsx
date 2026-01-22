import { Dialog } from "@/components/ui/dialog";
import { Award, FileText, X } from "lucide-react";
import { useState } from "react";

interface Offer {
  fournisseurId: {
    _id: string;
    name: string;
    email?: string;
  };
  isSelected?: boolean;
}

interface AttribuerConsultationModalProps {
  isOpen: boolean;
  onClose: () => void;
  offers: Offer[];
  onConfirm: (fournisseurId: string) => void;
  isLoading?: boolean;
}

export function AttribuerConsultationModal({
  isOpen,
  onClose,
  offers,
  onConfirm,
  isLoading,
}: AttribuerConsultationModalProps) {
  const [selectedFournisseur, setSelectedFournisseur] = useState<string | null>(
    null
  );
  const [showConfirmation, setShowConfirmation] = useState(false);

  const handleSelect = (fournisseurId: string) => {
    setSelectedFournisseur(fournisseurId);
    setShowConfirmation(true);
  };

  const handleConfirm = () => {
    if (selectedFournisseur) {
      onConfirm(selectedFournisseur);
    }
  };

  const handleCancel = () => {
    setShowConfirmation(false);
    setSelectedFournisseur(null);
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/50"
          onClick={onClose}
        />

        {/* Modal */}
        <div className="relative bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden z-50">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800">
              Attribuer la Consultation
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
              {offers && offers.length > 0 ? (
                <div className="space-y-4">
                  <p className="text-sm text-gray-600 mb-4">
                    Sélectionnez le fournisseur auquel vous souhaitez attribuer
                    cette consultation. Cette action est irréversible.
                  </p>

                  {offers.map((offer, index) => {
                    const fournisseur =
                      typeof offer.fournisseurId === "object"
                        ? offer.fournisseurId
                        : null;

                    if (!fournisseur) return null;

                    return (
                      <div
                        key={fournisseur._id || index}
                        className="border border-gray-200 rounded-lg p-4 hover:border-green-500 transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg text-gray-800 mb-2">
                              {fournisseur.name}
                            </h3>
                            {fournisseur.email && (
                              <p className="text-sm text-gray-600 mb-3">
                                {fournisseur.email}
                              </p>
                            )}
                          </div>

                          <button
                            onClick={() => handleSelect(fournisseur._id)}
                            disabled={isLoading}
                            className="ml-4 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                          >
                            <Award className="w-4 h-4" />
                            Attribuer
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-500">
                    Aucune offre n'a été soumise pour cette consultation.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="p-6">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    <svg
                      className="w-6 h-6 text-yellow-600"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-yellow-800 mb-2">
                      Action Irréversible
                    </h3>
                    <p className="text-yellow-700 text-sm mb-4">
                      Vous êtes sur le point d'attribuer cette consultation au
                      fournisseur sélectionné. Cette action changera le statut
                      de la consultation en "FERMÉ" et ne pourra pas être
                      annulée.
                    </p>
                    <p className="text-yellow-700 text-sm font-medium">
                      Êtes-vous sûr de vouloir continuer ?
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  onClick={handleCancel}
                  disabled={isLoading}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium transition-colors disabled:opacity-50"
                >
                  Annuler
                </button>
                <button
                  onClick={handleConfirm}
                  disabled={isLoading}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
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

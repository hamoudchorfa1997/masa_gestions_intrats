"use client";

import { useState } from "react";
import { useTranslation } from "next-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useConventionByConsultation,
  useCreateConvention,
  useUpdateConvention,
} from "@/lib/api/hooks/useConventions";
import { useToast } from "@/hooks/use-toast";
import {
  FileText,
  Check,
  Loader2,
  Plus,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { IConvention } from "@/models/Convention";

interface ConventionSectionProps {
  readonly consultationId: string;
  readonly consultationStatus: string;
  readonly fournisseurId: string;
  readonly fournisseurName: string;
  readonly montantTotal?: number;
}

export function ConventionSection({
  consultationId,
  consultationStatus,
  fournisseurId,
  fournisseurName,
  montantTotal: defaultMontant,
}: ConventionSectionProps) {
  const { t } = useTranslation("common");
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);

  // Form state
  const [reference, setReference] = useState("");
  const [montantTotal, setMontantTotal] = useState(
    defaultMontant?.toString() || "",
  );
  const [incoterms, setIncoterms] = useState("");
  const [notes, setNotes] = useState("");

  const { data: conventionData, isLoading } =
    useConventionByConsultation(consultationId);
  const createMutation = useCreateConvention();
  const updateMutation = useUpdateConvention();

  const convention = conventionData?.data?.[0];

  const handleCreateConvention = async () => {
    if (!reference || !montantTotal) {
      toast({
        title: t("convention.error"),
        description: t("convention.requiredFields"),
        variant: "destructive",
      });
      return;
    }

    try {
      await createMutation.mutateAsync({
        reference,
        consultationId,
        fournisseurId,
        montantTotal: Number.parseFloat(montantTotal),
        incoterms,
        notes,
      });
      toast({
        title: t("convention.success"),
        description: t("convention.created"),
      });
      setShowForm(false);
    } catch (error: any) {
      toast({
        title: t("convention.error"),
        description:
          error?.response?.data?.message || t("convention.createError"),
        variant: "destructive",
      });
    }
  };

  const handleChecklistUpdate = async (
    field: keyof IConvention["documentChecklist"],
    value: boolean,
  ) => {
    if (!convention?._id) return;

    try {
      await updateMutation.mutateAsync({
        id: convention._id.toString(),
        data: {
          documentChecklist: {
            [field]: value,
          },
        },
      });
      toast({
        title: t("convention.success"),
        description: t("convention.updated"),
      });
    } catch (error: any) {
      toast({
        title: t("convention.error"),
        description:
          error?.response?.data?.message || t("convention.updateError"),
        variant: "destructive",
      });
    }
  };

  // Only show for ATTRIBUTION_FAITE or DOSSIER_COMPLET status
  if (
    consultationStatus !== "ATTRIBUTION_FAITE" &&
    consultationStatus !== "DOSSIER_COMPLET"
  ) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
        </div>
      </div>
    );
  }

  // No convention yet - show create form or button
  if (!convention) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-amber-600 to-amber-700 px-6 py-4">
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            <FileText className="w-5 h-5" />
            {t("convention.title")}
          </h2>
        </div>

        <div className="p-6">
          {showForm ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="reference">
                    {t("convention.reference")} *
                  </Label>
                  <Input
                    id="reference"
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    placeholder={t("convention.referencePlaceholder")}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fournisseur">
                    {t("convention.fournisseur")}
                  </Label>
                  <Input id="fournisseur" value={fournisseurName} disabled />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="montantTotal">
                    {t("convention.montantTotal")} *
                  </Label>
                  <Input
                    id="montantTotal"
                    type="number"
                    value={montantTotal}
                    onChange={(e) => setMontantTotal(e.target.value)}
                    placeholder="0"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="incoterms">{t("convention.incoterms")}</Label>
                  <Input
                    id="incoterms"
                    value={incoterms}
                    onChange={(e) => setIncoterms(e.target.value)}
                    placeholder="FOB, CIF, etc."
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">{t("convention.notes")}</Label>
                <textarea
                  id="notes"
                  value={notes}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                    setNotes(e.target.value)
                  }
                  placeholder={t("convention.notesPlaceholder")}
                  rows={3}
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button variant="outline" onClick={() => setShowForm(false)}>
                  {t("cancel")}
                </Button>
                <Button
                  onClick={handleCreateConvention}
                  disabled={createMutation.isPending}
                  className="bg-amber-600 hover:bg-amber-700"
                >
                  {createMutation.isPending && (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  )}
                  {t("convention.create")}
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">
                {t("convention.noConventionYet")}
              </p>
              <Button
                onClick={() => setShowForm(true)}
                className="bg-amber-600 hover:bg-amber-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                {t("convention.create")}
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Convention exists - show details and checklist
  const checklist = convention.documentChecklist;
  const allChecked =
    checklist?.conventionSignee &&
    checklist?.marcheSignee &&
    checklist?.facture &&
    checklist?.justificatifFinancement;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
      <div
        className={`px-6 py-4 ${
          allChecked
            ? "bg-gradient-to-r from-teal-600 to-teal-700"
            : "bg-gradient-to-r from-amber-600 to-amber-700"
        }`}
      >
        <h2 className="text-xl font-semibold text-white flex items-center gap-2">
          <FileText className="w-5 h-5" />
          {t("convention.title")}
          {allChecked && <CheckCircle2 className="w-5 h-5 ml-2" />}
        </h2>
      </div>

      <div className="p-6 space-y-6">
        {/* Convention Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">{t("convention.reference")}</p>
            <p className="font-semibold text-gray-900">
              {convention.reference}
            </p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">
              {t("convention.fournisseur")}
            </p>
            <p className="font-semibold text-gray-900">
              {typeof convention.fournisseurId === "object"
                ? (convention.fournisseurId as any).name
                : fournisseurName}
            </p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">
              {t("convention.montantTotal")}
            </p>
            <p className="font-semibold text-gray-900">
              {convention.montantTotal?.toLocaleString()} MRU
            </p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">{t("convention.incoterms")}</p>
            <p className="font-semibold text-gray-900">
              {convention.incoterms || "-"}
            </p>
          </div>
        </div>

        {/* Document Checklist */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Check className="w-5 h-5 text-amber-600" />
            {t("convention.documentChecklist")}
          </h3>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <p className="text-sm text-amber-800 mb-4">
              {t("convention.checklistInfo")}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Convention signée */}
              <div
                className={`flex items-center space-x-3 p-3 rounded-lg border ${
                  checklist?.conventionSignee
                    ? "bg-green-50 border-green-200"
                    : "bg-white border-gray-200"
                }`}
              >
                <input
                  type="checkbox"
                  id="conventionSignee"
                  checked={checklist?.conventionSignee || false}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    handleChecklistUpdate("conventionSignee", e.target.checked)
                  }
                  disabled={updateMutation.isPending}
                  className="h-4 w-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                />
                <Label
                  htmlFor="conventionSignee"
                  className={`flex-1 cursor-pointer ${
                    checklist?.conventionSignee ? "text-green-800" : ""
                  }`}
                >
                  {t("convention.conventionSignee")}
                </Label>
                {checklist?.conventionSignee && (
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                )}
              </div>

              {/* Marché signé */}
              <div
                className={`flex items-center space-x-3 p-3 rounded-lg border ${
                  checklist?.marcheSignee
                    ? "bg-green-50 border-green-200"
                    : "bg-white border-gray-200"
                }`}
              >
                <input
                  type="checkbox"
                  id="marcheSignee"
                  checked={checklist?.marcheSignee || false}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    handleChecklistUpdate("marcheSignee", e.target.checked)
                  }
                  disabled={updateMutation.isPending}
                  className="h-4 w-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                />
                <Label
                  htmlFor="marcheSignee"
                  className={`flex-1 cursor-pointer ${
                    checklist?.marcheSignee ? "text-green-800" : ""
                  }`}
                >
                  {t("convention.marcheSignee")}
                </Label>
                {checklist?.marcheSignee && (
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                )}
              </div>

              {/* Facture */}
              <div
                className={`flex items-center space-x-3 p-3 rounded-lg border ${
                  checklist?.facture
                    ? "bg-green-50 border-green-200"
                    : "bg-white border-gray-200"
                }`}
              >
                <input
                  type="checkbox"
                  id="facture"
                  checked={checklist?.facture || false}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    handleChecklistUpdate("facture", e.target.checked)
                  }
                  disabled={updateMutation.isPending}
                  className="h-4 w-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                />
                <Label
                  htmlFor="facture"
                  className={`flex-1 cursor-pointer ${
                    checklist?.facture ? "text-green-800" : ""
                  }`}
                >
                  {t("convention.facture")}
                </Label>
                {checklist?.facture && (
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                )}
              </div>

              {/* Justificatif de Financement */}
              <div
                className={`flex items-center space-x-3 p-3 rounded-lg border ${
                  checklist?.justificatifFinancement
                    ? "bg-green-50 border-green-200"
                    : "bg-white border-gray-200"
                }`}
              >
                <input
                  type="checkbox"
                  id="justificatifFinancement"
                  checked={checklist?.justificatifFinancement || false}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    handleChecklistUpdate(
                      "justificatifFinancement",
                      e.target.checked,
                    )
                  }
                  disabled={updateMutation.isPending}
                  className="h-4 w-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                />
                <Label
                  htmlFor="justificatifFinancement"
                  className={`flex-1 cursor-pointer ${
                    checklist?.justificatifFinancement ? "text-green-800" : ""
                  }`}
                >
                  {t("convention.justificatifFinancement")}
                </Label>
                {checklist?.justificatifFinancement && (
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                )}
              </div>
            </div>

            {allChecked && (
              <div className="mt-4 p-3 bg-teal-100 border border-teal-300 rounded-lg flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-teal-700" />
                <p className="text-teal-800 font-medium">
                  {t("convention.dossierComplete")}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Notes */}
        {convention.notes && (
          <div>
            <h3 className="text-sm font-medium text-gray-600 mb-2">
              {t("convention.notes")}
            </h3>
            <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">
              {convention.notes}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

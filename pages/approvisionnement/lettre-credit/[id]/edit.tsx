import { withAppLayout } from "@/components/layout/withAppLayout";
import {
  useLettreCredit,
  useUpdateLettreCredit,
} from "@/lib/api/hooks/useLettreCredit";
import { useConsultations } from "@/lib/api/hooks/useConsultations";
import { useProducts } from "@/lib/api/hooks/useProduct";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import { useMemo, useRef, useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { FormBuilder } from "@/components/forms/FormBuilder";
import { FormFieldConfig } from "@/components/forms/types";
import { useTranslation } from "react-i18next";

function EditLettreCredit() {
  const router = useRouter();
  const { id } = router.query;
  const formRef = useRef<any>(null);
  const { t } = useTranslation();

  const { data: lettreCredit, isLoading } = useLettreCredit(id as string);
  const { data: consultationsData } = useConsultations({ limit: 100 });
  const { data: productsData } = useProducts({ limit: 100 });
  const updateLettreCredit = useUpdateLettreCredit();

  const consultationOptions = useMemo(() => {
    return (
      consultationsData?.data?.map((c: any) => {
        const besoin =
          c.besoinsId && typeof c.besoinsId === "object" ? c.besoinsId : null;
        const campaign =
          besoin?.campaignId && typeof besoin.campaignId === "object"
            ? besoin.campaignId
            : null;
        return {
          label: campaign?.name || "Consultation sans nom",
          value: c._id,
        };
      }) || []
    );
  }, [consultationsData]);

  const productOptions = useMemo(() => {
    return (
      productsData?.data?.map((p: any) => ({
        label: p.nameFr || p.name,
        value: p._id,
      })) || []
    );
  }, [productsData]);

  const formFields: FormFieldConfig[] = useMemo(
    () => [
      {
        name: "consultationId",
        type: "select" as const,
        label: "Consultation",
        options: consultationOptions,
        isSearchable: true,
        isRequired: true,
        placeholder: "Sélectionner une consultation",
        validation: {
          isRequired: "La consultation est requise",
        },
      },
      {
        name: "bankName",
        type: "text" as const,
        label: "Nom de la Banque",
        isRequired: false,
        placeholder: "Entrer le nom de la banque",
      },
      {
        name: "openedAt",
        type: "date" as const,
        label: "Date d'Ouverture",
        isRequired: true,
        validation: {
          isRequired: "La date d'ouverture est requise",
        },
      },
      {
        name: "confirmedAt",
        type: "date" as const,
        label: "Date de Confirmation",
        isRequired: true,
        validation: {
          isRequired: "La date de confirmation est requise",
        },
      },
      {
        name: "validatedAt",
        type: "date" as const,
        label: "Date de Validation",
        isRequired: true,
        validation: {
          isRequired: "La date de validation est requise",
        },
      },
      {
        name: "isValidatedByCdd",
        type: "checkbox" as const,
        label: "Validé par CDD",
        isRequired: false,
      },
      {
        name: "chargedQuantity",
        type: "compound" as const,
        label: "Quantités Chargées",
        isRequired: true,
        fields: [
          {
            name: "productId",
            type: "select" as const,
            label: "Produit",
            options: productOptions,
            isSearchable: true,
            isRequired: true,
            placeholder: "Sélectionner un produit",
            validation: {
              isRequired: "Le produit est requis",
            },
          },
          {
            name: "quantity",
            type: "number" as const,
            label: "Quantité",
            isRequired: true,
            placeholder: "Entrer la quantité",
            validation: {
              isRequired: "La quantité est requise",
              min: { value: 0, message: "La quantité doit être positive" },
            },
          },
        ],
      },
      {
        name: "documents",
        type: "file" as const,
        label: "Documents",
        isRequired: false,
        multiple: true,
        accept: ".pdf,.doc,.docx,.jpg,.jpeg,.png",
      },
    ],
    [consultationOptions, productOptions],
  );

  // Set default values when lettreCredit is loaded
  const defaultValues = useMemo(() => {
    if (!lettreCredit) return {};

    return {
      consultationId:
        typeof lettreCredit.consultationId === "object"
          ? (lettreCredit.consultationId as any)._id
          : lettreCredit.consultationId,
      bankName: lettreCredit.bankName || "",
      openedAt: lettreCredit.openedAt
        ? new Date(lettreCredit.openedAt).toISOString().split("T")[0]
        : "",
      confirmedAt: lettreCredit.confirmedAt
        ? new Date(lettreCredit.confirmedAt).toISOString().split("T")[0]
        : "",
      validatedAt: lettreCredit.validatedAt
        ? new Date(lettreCredit.validatedAt).toISOString().split("T")[0]
        : "",
      isValidatedByCdd: lettreCredit.isValidatedByCdd || false,
      chargedQuantity:
        lettreCredit.chargedQuantity?.map((item: any) => ({
          productId:
            typeof item.productId === "object"
              ? item.productId._id
              : item.productId,
          quantity: item.quantity,
        })) || [],
      documents: lettreCredit.documents || [],
    };
  }, [lettreCredit]);

  // Reset form when defaultValues change
  useEffect(() => {
    if (lettreCredit && formRef.current) {
      formRef.current.reset(defaultValues);
    }
  }, [lettreCredit, defaultValues]);

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p>Chargement...</p>
      </div>
    );
  }

  if (!lettreCredit) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p className="text-red-600 mb-4">Lettre de crédit non trouvée</p>
        <Button onClick={() => router.push("/approvisionnement/lettre-credit")}>
          Retour aux lettres de crédit
        </Button>
      </div>
    );
  }

  const handleFormSubmit = async (data: any) => {
    try {
      await updateLettreCredit.mutateAsync({
        id: id as string,
        data: {
          ...data,
          chargedQuantity: data.chargedQuantity || [],
        },
      });

      toast({
        title: "Succès",
        description: "Lettre de crédit modifiée avec succès",
      });

      router.push(`/approvisionnement/lettre-credit/${id}`);
    } catch (error: any) {
      console.error("Error updating lettre de crédit:", error);
      toast({
        title: "Erreur",
        description:
          error.response?.data?.message ||
          "Erreur lors de la modification de la lettre de crédit",
        variant: "destructive",
      });
    }
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => router.push(`/approvisionnement/lettre-credit/${id}`)}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour
        </Button>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100">
        <div className="bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] px-6 py-4">
          <h1 className="text-xl font-semibold text-white">
            Modifier la Lettre de Crédit
          </h1>
        </div>

        <div className="p-6">
          <FormBuilder
            ref={formRef}
            fields={formFields}
            onSubmit={handleFormSubmit}
            submitButtonText="Enregistrer les modifications"
            cancelButtonText="Annuler"
            onCancel={handleCancel}
            defaultValues={defaultValues}
            className="space-y-5"
          />
        </div>
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: () => "Modifier la Lettre de Crédit",
})(EditLettreCredit);

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

import React, { useRef, useMemo, useEffect } from "react";
import { FormBuilder } from "@/components/forms";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { useTranslation } from "react-i18next";
import type { FormConfig } from "@/components/forms/types";
import { useRouter } from "next/router";
import {
  useLettreCredit,
  useUpdateLettreCredit,
} from "@/lib/api/hooks/useLettreCredit";
import toast from "react-hot-toast";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { GetServerSidePropsContext } from "next";
import Loader from "@/components/layout/Loader";

function EditLettreCredit() {
  const { t } = useTranslation();
  const formRef = useRef<any>(null);
  const router = useRouter();
  const { id } = router.query;
  //   const formRef = useRef<any>(null);

  const { data: lettreCredit, isLoading } = useLettreCredit(id as string);
  const updateMutation = useUpdateLettreCredit();

  // Get convention from lettreCredit
  const convention = useMemo(() => {
    if (!lettreCredit?.conventionId) return null;
    if (typeof lettreCredit.conventionId === "object") {
      return lettreCredit.conventionId as any;
    }
    return null;
  }, [lettreCredit]);

  const consultation = useMemo(() => {
    if (!convention?.consultationId) return null;
    if (typeof convention.consultationId === "object") {
      return convention.consultationId as any;
    }
    return null;
  }, [convention]);

  const fournisseur = useMemo(() => {
    if (!convention?.fournisseurId) return null;
    if (typeof convention.fournisseurId === "object") {
      return convention.fournisseurId as any;
    }
    return null;
  }, [convention]);

  // Set default values when lettreCredit is loaded
  const defaultValues = useMemo(() => {
    if (!lettreCredit) return {};

    return {
      lcReference: lettreCredit.lcReference || "",
      banqueEmetrice: lettreCredit.banqueEmetrice || "",
      amount: lettreCredit.amount || 0,
      tolerancePercent: lettreCredit.tolerancePercent || 0,
      "deadlines.loadingDeadline": lettreCredit.deadlines?.loadingDeadline
        ? new Date(lettreCredit.deadlines.loadingDeadline)
        : undefined,
      "deadlines.deliveryDeadline": lettreCredit.deadlines?.deliveryDeadline
        ? new Date(lettreCredit.deadlines.deliveryDeadline)
        : undefined,
      "deadlines.blPresentationDeadline": lettreCredit.deadlines
        ?.blPresentationDeadline
        ? new Date(lettreCredit.deadlines.blPresentationDeadline)
        : undefined,
      documents: lettreCredit.documents || [],
    };
  }, [lettreCredit]);

  const formConfig: FormConfig = {
    numberCols: 1,
    groups: [
      {
        fields: [
          {
            name: "lcReference",
            type: "text",
            label: t("lettreCredit.lcReference"),
            placeholder: t("lettreCredit.enterLcReference"),
            isRequired: true,
          },
          {
            name: "banqueEmetrice",
            type: "text",
            label: t("lettreCredit.bank"),
            placeholder: t("lettreCredit.enterBank"),
            isRequired: true,
          },
          {
            name: "amount",
            type: "number",
            label: t("lettreCredit.amount"),
            placeholder: t("lettreCredit.enterAmount"),
            isRequired: true,
          },
          {
            name: "tolerancePercent",
            type: "number",
            label: t("lettreCredit.tolerancePercent"),
            placeholder: "±10",
          },
        ],
      },
      {
        // title: t("lettreCredit.deadlines"),
        fields: [
          {
            name: "deadlines.loadingDeadline",
            type: "date",
            label: t("lettreCredit.loadingDeadline"),
            isRequired: true,
          },
          {
            name: "deadlines.deliveryDeadline",
            type: "date",
            label: t("lettreCredit.deliveryDeadline"),
            isRequired: true,
          },
          {
            name: "deadlines.blPresentationDeadline",
            type: "date",
            label: t("lettreCredit.blPresentationDeadline"),
            isRequired: true,
          },
        ],
      },
      {
        fields: [
          {
            name: "documents",
            type: "file",
            isMultiple: true,
            label: t("lettreCredit.documents"),
            accept: ".pdf,.doc,.docx,.jpg,.png",
          },
        ],
      },
    ],

    submitButtonText: t("common.save"),
    hasResetButton: false,
    defaultValues,

    onSubmit: async (data: any) => {
      try {
        if (!lettreCredit?._id) {
          toast.error(t("actions.update_error"));
          return;
        }

        const payload = {
          conventionId: lettreCredit.conventionId,
          lcReference: data.lcReference,
          banqueEmetrice: data.banqueEmetrice,
          amount: Number(data.amount),
          tolerancePercent: data.tolerancePercent
            ? Number(data.tolerancePercent)
            : undefined,
          deadlines: {
            loadingDeadline: data.deadlines.loadingDeadline,
            deliveryDeadline: data.deadlines.deliveryDeadline,
            blPresentationDeadline: data.deadlines.blPresentationDeadline,
          },
          documents: data.documents || [],
        };

        await toast.promise(
          updateMutation.mutateAsync({
            id: String(lettreCredit._id),
            data: payload,
          }),
          {
            loading: t("actions.loading_update"),
            success: t("lettreCredit.updateSuccess"),
            error: t("actions.update_error"),
          },
        );

        router.push(`/approvisionnement/lettre-credit/${lettreCredit._id}`);
      } catch (error) {
        console.error("Error updating lettre credit:", error);
        toast.error(t("actions.update_error"));
      }
    },
  };

  if (isLoading) {
    return <Loader />;
  }

  if (!lettreCredit) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p className="text-red-600 mb-4">
          {t("lettreCredit.notFound") || "Lettre de crédit non trouvée"}
        </p>
        <button
          onClick={() => router.push("/approvisionnement/lettre-credit")}
          className="px-4 py-2 bg-[#2E7D32] text-white rounded hover:bg-[#1B5E20]"
        >
          {t("lettreCredit.goBack") || "Retour"}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Convention Information Card (Read-only) */}
      {convention && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            {t("lettreCredit.conventionInfo")}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
            <div>
              <p className="text-sm text-gray-600">
                {t("lettreCredit.reference")}
              </p>
              <p className="font-semibold text-gray-900">
                {convention.reference || "N/A"}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">
                {t("lettreCredit.fournisseur")}
              </p>
              <p className="font-semibold text-gray-900">
                {fournisseur?.name || "N/A"}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">
                {t("lettreCredit.amount")}
              </p>
              <p className="font-semibold text-gray-900">
                {convention.montantTotal
                  ? `${convention.montantTotal.toLocaleString()} MRU`
                  : "N/A"}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">
                {t("lettreCredit.incoterms")}
              </p>
              <p className="font-semibold text-gray-900">
                {convention.incoterms || "N/A"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Form */}
      <FormBuilder ref={formRef} {...formConfig} />
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("lettreCredit.editTitle"),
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

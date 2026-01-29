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

function EditLettreCredit() {
  const { t } = useTranslation();
  const formRef = useRef<any>(null);
  const router = useRouter();
  const { id } = router.query;
  //   const formRef = useRef<any>(null);

  const { data: lettreCredit, isLoading } = useLettreCredit(id as string);
  const updateMutation = useUpdateLettreCredit();

  // Get consultation from lettreCredit
  const consultation = useMemo(() => {
    if (!lettreCredit?.consultationId) return null;
    if (typeof lettreCredit.consultationId === "object") {
      return lettreCredit.consultationId as any;
    }
    return null;
  }, [lettreCredit]);

  // Get products from consultation's besoin
  const consultationProducts = useMemo(() => {
    if (!consultation?.besoinsId || typeof consultation.besoinsId !== "object")
      return [];

    const besoin = consultation.besoinsId as any;
    if (!besoin.products || !Array.isArray(besoin.products)) return [];

    return besoin.products.map((p: any) => ({
      productId: p.productId?._id || p.productId,
      productName: p.productId?.nameFr || p.productId?.name || "N/A",
      quantity: p.quantity || 0,
      unit: p.productId?.unit || "",
    }));
  }, [consultation]);

  // Get selected fournisseur
  const selectedFournisseur = useMemo(() => {
    if (!consultation?.selectedFournisseurId) return null;
    if (typeof consultation.selectedFournisseurId === "object") {
      return consultation.selectedFournisseurId;
    }
    return null;
  }, [consultation]);

  // Set default values when lettreCredit is loaded
  const defaultValues = useMemo(() => {
    if (!lettreCredit) return {};

    return {
      bankName: lettreCredit.bankName || "",
      openedAt: lettreCredit.openedAt
        ? new Date(lettreCredit.openedAt)
        : undefined,
      confirmedAt: lettreCredit.confirmedAt
        ? new Date(lettreCredit.confirmedAt)
        : undefined,
      validatedAt: lettreCredit.validatedAt
        ? new Date(lettreCredit.validatedAt)
        : undefined,
      isValidatedByCdd: lettreCredit.isValidatedByCdd || false,
      documents: lettreCredit.documents || [],
    };
  }, [lettreCredit]);

  const formConfig: FormConfig = {
    numberCols: 1,
    groups: [
      {
        fields: [
          {
            name: "bankName",
            type: "text",
            label: t("lettreCredit.bankName"),
            placeholder: t("lettreCredit.enterBankName"),
          },
          {
            name: "openedAt",
            type: "date",
            label: t("lettreCredit.openedAt"),
            isRequired: true,
          },
          {
            name: "confirmedAt",
            type: "date",
            label: t("lettreCredit.confirmedAt"),
            isRequired: true,
          },
          {
            name: "validatedAt",
            type: "date",
            label: t("lettreCredit.validatedAt"),
          },
          {
            name: "isValidatedByCdd",
            type: "checkbox",
            label: t("lettreCredit.validatedByCdd"),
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

        // Keep the same chargedQuantity from the original letter
        const payload = {
          ...data,
          consultationId: lettreCredit.consultationId,
          chargedQuantity: lettreCredit.chargedQuantity,
          isValidatedByCdd: Boolean(data.isValidatedByCdd),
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

  //   // Reset form when defaultValues change
  //   useEffect(() => {
  //     if (lettreCredit && formRef.current && defaultValues) {
  //       formRef.current.reset(defaultValues);
  //     }
  //   }, [lettreCredit, defaultValues]);

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p>{t("common.loading")}</p>
      </div>
    );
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
      {/* Consultation Information Card (Read-only) */}
      {consultation && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            {t("lettreCredit.consultationInfo")}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg mb-4">
            <div>
              <p className="text-sm text-gray-600">
                {t("lettreCredit.campaign")}
              </p>
              <p className="font-semibold text-gray-900">
                {consultation.besoinsId?.campaignId?.name || "N/A"}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">
                {t("lettreCredit.launchDate")}
              </p>
              <p className="font-semibold text-gray-900">
                {consultation.launchDateAt
                  ? new Date(consultation.launchDateAt).toLocaleDateString()
                  : "N/A"}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">
                {t("lettreCredit.selectedFournisseur")}
              </p>
              <p className="font-semibold text-gray-900">
                {selectedFournisseur?.name ||
                  consultation.selectedFournisseurId?.name ||
                  "N/A"}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">
                {t("lettreCredit.status")}
              </p>
              <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                {consultation.status}
              </span>
            </div>
          </div>

          {/* Products List (Read-only) */}
          <div>
            <h3 className="text-md font-semibold text-gray-900 mb-3">
              {t("lettreCredit.productsList")}
            </h3>
            {consultationProducts.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-[#2E7D32] text-white">
                      <th className="text-left px-4 py-3 text-sm font-medium">
                        {t("lettreCredit.product")}
                      </th>
                      <th className="text-left px-4 py-3 text-sm font-medium">
                        {t("lettreCredit.quantity")}
                      </th>
                      <th className="text-left px-4 py-3 text-sm font-medium">
                        {t("lettreCredit.unit")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {consultationProducts.map((product: any, index: number) => (
                      <tr
                        key={index}
                        className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                      >
                        <td className="px-4 py-3 text-sm text-gray-700 border-b border-gray-200">
                          {product.productName}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700 border-b border-gray-200">
                          {product.quantity.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700 border-b border-gray-200">
                          {product.unit}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-500 italic">
                {t("lettreCredit.noProducts")}
              </p>
            )}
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

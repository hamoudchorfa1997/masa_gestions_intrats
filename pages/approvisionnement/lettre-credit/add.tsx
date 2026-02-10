import React, { useRef, useState, useMemo } from "react";
import { FormBuilder } from "@/components/forms";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { useTranslation } from "react-i18next";
import type { FormConfig } from "@/components/forms/types";
import { useRouter } from "next/router";
import { useCreateLettreCredit } from "@/lib/api/hooks/useLettreCredit";
import { useConsultations } from "@/lib/api/hooks/useConsultations";
import toast from "react-hot-toast";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { GetStaticPropsContext } from "next";

function AddLettreCredit() {
  const { t } = useTranslation();
  const router = useRouter();
  const formRef = useRef<any>(null);
  const { consultationId } = router.query; // Get consultation ID from URL

  const createMutation = useCreateLettreCredit();
  const { data: consultations } = useConsultations({
    limit: 100,
  });

  // Get the specific consultation
  const consultation = useMemo(() => {
    if (!consultationId || !consultations?.data) return null;
    return consultations.data.find((c: any) => c._id === consultationId);
  }, [consultationId, consultations]);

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

  const formConfig: FormConfig = {
    numberCols: 1,
    groups: [
      {
        fields: [
          {
            name: "consultationId",
            type: "hidden",
            // defaultValue: consultation?._id,
          },
        ],
      },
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

    onSubmit: async (data: any) => {
      try {
        // Validate consultation
        if (!consultation?._id) {
          toast.error(t("lettreCredit.consultationRequired"));
          return;
        }

        // Use all products from consultation as chargedQuantity
        const chargedQuantity = consultationProducts.map((p: any) => ({
          productId: p.productId,
          quantity: p.quantity,
        }));

        if (chargedQuantity.length === 0) {
          toast.error(t("lettreCredit.noProductsInConsultation"));
          return;
        }

        const payload = {
          ...data,
          consultationId: consultation._id,
          chargedQuantity,
          isValidatedByCdd: Boolean(data.isValidatedByCdd),
        };

        await toast.promise(createMutation.mutateAsync(payload), {
          loading: t("actions.loading_creation"),
          success: t("actions.record_created"),
          error: t("actions.creation_error"),
        });

        router.push("/approvisionnement/lettre-credit");
      } catch (error) {
        console.error("Error creating lettre credit:", error);
        toast.error(t("actions.creation_error"));
      }
    },
  };

  if (!consultation) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p className="text-gray-600 mb-4">
          {t("lettreCredit.noConsultationSelected")}
        </p>
        <button
          onClick={() => router.push("/approvisionnement/consultations")}
          className="px-4 py-2 bg-[#2E7D32] text-white rounded hover:bg-[#1B5E20]"
        >
          {t("lettreCredit.goToConsultations")}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Consultation Information Card */}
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
              {typeof consultation.besoinsId === "object" &&
              consultation.besoinsId &&
              "campaignId" in consultation.besoinsId &&
              typeof consultation.besoinsId.campaignId === "object" &&
              consultation.besoinsId.campaignId &&
              "name" in consultation.besoinsId.campaignId
                ? (consultation.besoinsId.campaignId as any).name
                : "N/A"}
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
              {(typeof selectedFournisseur === "object" &&
                (selectedFournisseur as any)?.name) ||
                (typeof consultation.selectedFournisseurId === "object" &&
                  "name" in consultation.selectedFournisseurId &&
                  (consultation.selectedFournisseurId as any).name) ||
                "N/A"}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">{t("lettreCredit.status")}</p>
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              {t(`consultation.status.${consultation.status}`)}
            </span>
          </div>
        </div>

        {/* Products List */}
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

      {/* Form */}
      <FormBuilder ref={formRef} {...formConfig} />
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("lettreCredit.newTitle"),
})(AddLettreCredit);
export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

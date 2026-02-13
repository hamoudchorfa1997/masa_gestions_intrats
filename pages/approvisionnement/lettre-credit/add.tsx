import React, { useRef, useState, useMemo, useEffect } from "react";
import { FormBuilder } from "@/components/forms";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { useTranslation } from "react-i18next";
import type { FormConfig } from "@/components/forms/types";
import { useRouter } from "next/router";
import { useCreateLettreCredit } from "@/lib/api/hooks/useLettreCredit";
import toast from "react-hot-toast";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { GetStaticPropsContext } from "next";
import axios from "axios";

function AddLettreCredit() {
  const { t } = useTranslation();
  const router = useRouter();
  const formRef = useRef<any>(null);
  const { conventionId } = router.query; // Get convention ID from URL

  const createMutation = useCreateLettreCredit();
  const [convention, setConvention] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Fetch convention details
  useEffect(() => {
    if (!conventionId || typeof conventionId !== "string") {
      setLoading(false);
      return;
    }

    const fetchConvention = async () => {
      try {
        const response = await axios.get(`/api/conventions/${conventionId}`);
        setConvention(response.data);
      } catch (error) {
        console.error("Error fetching convention:", error);
        toast.error(t("lettreCredit.conventionFetchError"));
      } finally {
        setLoading(false);
      }
    };

    fetchConvention();
  }, [conventionId, t]);

  const formConfig: FormConfig = {
    numberCols: 1,
    groups: [
      {
        fields: [
          {
            name: "conventionId",
            type: "hidden",
            // defaultValue: convention?._id,
          },
        ],
      },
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

    onSubmit: async (data: any) => {
      try {
        // Validate convention
        if (!convention?._id) {
          toast.error(t("lettreCredit.conventionRequired"));
          return;
        }

        const payload = {
          conventionId: convention._id,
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

        await toast.promise(createMutation.mutateAsync(payload as any), {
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

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p className="text-gray-600">{t("common.loading")}</p>
      </div>
    );
  }

  if (!convention) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p className="text-gray-600 mb-4">
          {t("lettreCredit.noConventionSelected")}
        </p>
        <button
          onClick={() => router.push("/approvisionnement/lettre-credit")}
          className="px-4 py-2 bg-[#2E7D32] text-white rounded hover:bg-[#1B5E20]"
        >
          {t("common.back")}
        </button>
      </div>
    );
  }

  const consultation = convention.consultationId;
  const fournisseur = convention.fournisseurId;

  return (
    <div className="space-y-6">
      {/* Convention Information Card */}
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
              {typeof fournisseur === "object" && fournisseur?.name
                ? fournisseur.name
                : "N/A"}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">{t("lettreCredit.amount")}</p>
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

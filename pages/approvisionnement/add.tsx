import React, { useRef } from "react";
import { FormBuilder } from "@/components/forms";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { useTranslation } from "react-i18next";
import { ChevronRight } from "lucide-react";
import type { FormConfig } from "@/components/forms/types";

function AddBesoin() {
  const { t } = useTranslation();
  const formRef = useRef<any>(null);

  const formConfig: FormConfig = {
    numberCols: 2,
    groups: [
      {
        fields: [
          {
            name: "campagne",
            type: "text",
            label: t("approvisionnement.campaign"),
            placeholder: t("approvisionnement.enter_campaign_name"),
            isRequired: true,
          },
          {
            name: "dateLimite",
            type: "date",
            label: t("approvisionnement.date_limit"),
            isRequired: true,
          },
          {
            name: "justification",
            type: "file",
            label: t("approvisionnement.justification"),
            isRequired: true,
          },
        ],
      },
      {
        fields: [
          {
            name: "ureaSelected",
            type: "product",
            headerTitle: {
              left: t("approvisionnement.product"),
              right: t("approvisionnement.quantity"),
            },
            label: "Urée",
            product: {
              label: "Urée",
              unit: "Kg",
              quantityName: "ureaQuantity",
            },
          },
          {
            name: "dapSelected",
            type: "product",
            label: "DAP",
            product: {
              label: "DAP",
              unit: "Kg",
              quantityName: "dapQuantity",
            },
          },
        ],
      },
    ],

    submitButtonText: t("common.save"),
    hasResetButton: false,

    onSubmit: (data) => {
      console.log("AddBesoin payload:", data);
    },
  };

  return (
    <FormBuilder ref={formRef} {...formConfig} />

    // {/* <div className="flex justify-end gap-4 mt-12">
    //   <button
    //     type="button"
    //     className="px-8 py-2.5 border border-gray-300 rounded-lg text-gray-600 font-medium hover:bg-gray-50"
    //   >
    //     {t("common.cancel")}
    //   </button>

    //   <button
    //     type="submit"
    //     form="form-builder"
    //     className="bg-[#004d00] text-white px-8 py-2.5 rounded-lg font-medium flex items-center gap-2 hover:bg-[#003300]"
    //   >
    //     {t("common.save")} <ChevronRight size={18} />
    //   </button>
    // </div> */}
  );
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.add_besoins"),
})(AddBesoin);

export async function getStaticProps({ locale }: any) {
  const { serverSideTranslations } = await import(
    "next-i18next/serverSideTranslations"
  );

  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

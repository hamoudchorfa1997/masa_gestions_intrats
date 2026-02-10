import React from "react";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader } from "lucide-react";
import { withAppLayout } from "@/components/layout/withAppLayout";
import Restricted from "@/components/restricted/Restricted";
import { PERMISSIONS } from "@/constants/permissions";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { FormBuilder } from "@/components/forms";
import type { FormConfig } from "@/components/forms/types";

import {
  useAdjustStock,
  useEcartById,
  useAvailableLots,
} from "@/lib/api/hooks/useEcarts";
import { ADJUSTMENT_TYPE } from "@/lib/ecarts-utils";

interface IStockLot {
  _id: string;
  lotId: string;
  quantity: number;
  product?: { name: string; _id: string };
  entrepot?: { name: string; _id: string };
}

function StockAdjustmentPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const { ecartId } = router.query;
  const { mutateAsync: adjustStock } = useAdjustStock();

  // Fetch ecart data to get product/entrepot info
  const { data: ecartData, isLoading: ecartLoading } = useEcartById(
    ecartId as string,
  );

  // Fetch available stock lots
  const { data: lotsData = [] } = useAvailableLots(
    ecartData?.productId?._id || ecartData?.entrepotId?._id
      ? {
          productId: ecartData?.productId?._id,
          entrepotId: ecartData?.entrepotId?._id,
        }
      : undefined,
  );

  const adjustmentTypeOptions = [
    { label: t("adjustment.damage"), value: ADJUSTMENT_TYPE.DAMAGE },
    { label: t("adjustment.return"), value: ADJUSTMENT_TYPE.RETURN },
    { label: t("adjustment.loss"), value: ADJUSTMENT_TYPE.LOSS },
    { label: t("adjustment.adjustment"), value: ADJUSTMENT_TYPE.ADJUSTMENT },
  ];

  const lotOptions = lotsData.map((lot: IStockLot) => ({
    label: `${lot.lotId} (${lot.quantity} units)${lot.product ? ` - ${lot.product.name}` : ""}`,
    value: lot.lotId,
  }));

  const formConfig: FormConfig = {
    fields: [
      {
        name: "adjustmentType",
        type: "select",
        label: t("ecarts.adjustment_type"),
        isRequired: true,
        options: adjustmentTypeOptions,
      },
      {
        name: "notes",
        type: "textarea",
        label: t("common.notes"),
        placeholder: t("ecarts.enter_adjustment_notes"),
      },
    ],
    submitButtonText: "ecarts.create_adjustment",
    hasResetButton: true,
    onSubmit: async (data) => {
      if (!ecartId) return;

      try {
        const payload = {
          ecartId: ecartId as string,
          adjustmentType: data.adjustmentType,
          affectedLots: data.affectedLots || [],
          notes: data.notes,
        };

        await adjustStock(payload);

        toast.success(t("ecarts.messages.adjustment_created"));
        router.push("/ecarts");
      } catch (error: any) {
        toast.error(
          error.response?.data?.message ||
            t("ecarts.messages.adjustment_failed"),
        );
      }
    },
  };

  return (
    <Restricted
      permission={PERMISSIONS.ECARTS.ADJUST_STOCK}
      showFallback={true}>
      <div className="space-y-6">
        {/* Ecart Info Card */}
        {ecartLoading ? (
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-center py-8">
                <Loader className="w-5 h-5 animate-spin text-blue-600 mr-2" />
                <span>{t("common.loading")}</span>
              </div>
            </CardContent>
          </Card>
        ) : ecartData ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {t("ecarts.ecart_information")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-600 font-semibold uppercase">
                    {t("ecarts.description")}
                  </p>
                  <p className="text-sm font-medium text-gray-900 mt-1">
                    {ecartData.description}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 font-semibold uppercase">
                    {t("ecarts.discrepancy")}
                  </p>
                  <p className="text-sm font-semibold text-red-600 mt-1">
                    {ecartData.discrepancyValue} (
                    {ecartData.discrepancyPercentage?.toFixed(2)}%)
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : null}

        {/* Form */}
        <Card>
          <CardContent className="pt-6">
            <FormBuilder {...formConfig} />
          </CardContent>
        </Card>
      </div>
    </Restricted>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("ecarts.stock_adjustment"),
})(StockAdjustmentPage);

export async function getStaticProps(context: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(context.locale || "fr", ["common"])),
    },
  };
}

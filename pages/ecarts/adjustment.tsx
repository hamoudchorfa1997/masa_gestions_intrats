import React from "react";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader, Trash2, Plus, ArrowLeft } from "lucide-react";
import { withAppLayout } from "@/components/layout/withAppLayout";
import Restricted from "@/components/restricted/Restricted";
import { PERMISSIONS } from "@/constants/permissions";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";

import {
  useAdjustStock,
  useEcartById,
  useAvailableLots,
} from "@/lib/api/hooks/useEcarts";
import { ADJUSTMENT_TYPE } from "@/lib/ecarts-utils";

interface AffectedLot {
  lotId: string;
  quantity: number;
}

interface StockAdjustmentFormData {
  adjustmentType: "DAMAGE" | "RETURN" | "LOSS" | "ADJUSTMENT";
  affectedLots: AffectedLot[];
  notes?: string;
}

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
  const { mutateAsync: adjustStock, isPending } = useAdjustStock();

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

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
    watch,
  } = useForm<StockAdjustmentFormData>({
    defaultValues: {
      adjustmentType: ADJUSTMENT_TYPE.DAMAGE,
      affectedLots: [{ lotId: "", quantity: 0 }],
      notes: "",
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "affectedLots",
  });

  const onSubmit = async (data: StockAdjustmentFormData) => {
    if (!ecartId) return;

    try {
      // Validate that all lots have valid quantities
      const validLots = data.affectedLots.filter(
        (lot) => lot.lotId && lot.quantity > 0,
      );

      if (validLots.length === 0) {
        toast.error(t("ecarts.validations.select_at_least_one_lot"));
        return;
      }

      const payload = {
        ecartId: ecartId as string,
        adjustmentType: data.adjustmentType,
        affectedLots: validLots,
        notes: data.notes,
      };

      await adjustStock(payload);

      toast.success(t("ecarts.messages.adjustment_created"));
      reset();
      router.push("/ecarts");
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || t("ecarts.messages.adjustment_failed"),
      );
    }
  };

  const affectedLotsValue = watch("affectedLots");
  const totalAffectedQuantity = affectedLotsValue.reduce(
    (sum, lot) => sum + (lot.quantity || 0),
    0,
  );

  if (!ecartId) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-600">{t("common.loading")}</p>
      </div>
    );
  }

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
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Adjustment Type */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  {t("ecarts.adjustment_type")} *
                </label>
                <select
                  {...register("adjustmentType", {
                    required: t("validations.required"),
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value={ADJUSTMENT_TYPE.DAMAGE}>
                    {t("adjustment.damage")}
                  </option>
                  <option value={ADJUSTMENT_TYPE.RETURN}>
                    {t("adjustment.return")}
                  </option>
                  <option value={ADJUSTMENT_TYPE.LOSS}>
                    {t("adjustment.loss")}
                  </option>
                  <option value={ADJUSTMENT_TYPE.ADJUSTMENT}>
                    {t("adjustment.adjustment")}
                  </option>
                </select>
                {errors.adjustmentType && (
                  <p className="text-red-600 text-sm mt-1">
                    {errors.adjustmentType.message}
                  </p>
                )}
              </div>

              {/* Affected Lots */}
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-sm">
                      {t("ecarts.affected_lots")}
                    </CardTitle>
                    <Badge variant="secondary">
                      {totalAffectedQuantity} units
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {fields.map((field, index) => (
                    <div
                      key={field.id}
                      className="flex gap-2 items-end bg-gray-50 p-3 rounded">
                      <div className="flex-1">
                        <label className="text-xs text-gray-600">
                          {t("ecarts.select_lot")}
                        </label>
                        <Controller
                          name={`affectedLots.${index}.lotId`}
                          control={control}
                          rules={{ required: t("validations.required") }}
                          render={({ field: fieldProps }) => (
                            <select
                              {...fieldProps}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                              <option value="">{t("ecarts.select_lot")}</option>
                              {lotsData?.map((lot: IStockLot) => (
                                <option key={lot._id} value={lot.lotId}>
                                  {lot.lotId} ({lot.quantity} units)
                                  {lot.product && ` - ${lot.product.name}`}
                                </option>
                              ))}
                            </select>
                          )}
                        />
                      </div>

                      <div className="w-32">
                        <label className="text-xs text-gray-600">
                          {t("common.quantity")}
                        </label>
                        <input
                          type="number"
                          {...register(`affectedLots.${index}.quantity`, {
                            valueAsNumber: true,
                            required: t("validations.required"),
                            min: {
                              value: 0,
                              message: t("validations.min_value", { min: 0 }),
                            },
                          })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="0"
                        />
                      </div>

                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => remove(index)}
                        disabled={fields.length === 1}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => append({ lotId: "", quantity: 0 })}
                    className="w-full">
                    <Plus className="w-3 h-3 mr-1" />
                    {t("ecarts.add_another_lot")}
                  </Button>
                </CardContent>
              </Card>

              {/* Additional Notes */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  {t("common.notes")}
                </label>
                <textarea
                  {...register("notes")}
                  placeholder={t("ecarts.enter_adjustment_notes")}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
                />
              </div>

              {/* Form Actions */}
              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                  disabled={isPending}>
                  {t("common.cancel")}
                </Button>
                <Button type="submit" disabled={isPending}>
                  {isPending && (
                    <Loader className="w-4 h-4 mr-2 animate-spin" />
                  )}
                  {t("ecarts.create_adjustment")}
                </Button>
              </div>
            </form>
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

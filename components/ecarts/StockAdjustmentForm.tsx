import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import toast from "react-hot-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader, Trash2, Plus } from "lucide-react";

import { useAdjustStock, useEcartById, useAvailableLots } from "@/lib/api/hooks/useEcarts";
import { ADJUSTMENT_TYPE, getAdjustmentTypeLabel } from "@/lib/ecarts-utils";

interface StockAdjustmentFormProps {
  ecartId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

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

export default function StockAdjustmentForm({
  ecartId,
  open,
  onOpenChange,
  onSuccess,
}: StockAdjustmentFormProps) {
  const { t } = useTranslation();
  const { mutateAsync: adjustStock, isPending } = useAdjustStock();

  // Fetch ecart data to get product/entrepot info
  const { data: ecartData } = useEcartById(ecartId);

  // Fetch available stock lots
  const { data: lotsData = [] } = useAvailableLots(
    ecartData?.productId?._id || ecartData?.entrepotId?._id
      ? {
          productId: ecartData?.productId?._id,
          entrepotId: ecartData?.entrepotId?._id,
        }
      : undefined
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
        ecartId,
        adjustmentType: data.adjustmentType,
        affectedLots: validLots,
        notes: data.notes,
      };

      await adjustStock(payload);

      toast.success(t("ecarts.messages.adjustment_created"));
      reset();
      onOpenChange(false);
      onSuccess();
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || t("ecarts.messages.adjustment_failed")
      );
    }
  };

  const affectedLotsValue = watch("affectedLots");
  const totalAffectedQuantity = affectedLotsValue.reduce(
    (sum, lot) => sum + (lot.quantity || 0),
    0,
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t("ecarts.stock_adjustment")}</DialogTitle>
          <DialogDescription>
            {t("ecarts.manage_damage_returns_description")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Ecart Summary */}
          {ecartData && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">
                  {t("ecarts.ecart_information")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-xs text-gray-600">
                      {t("ecarts.description")}
                    </span>
                    <p className="text-sm font-medium">
                      {ecartData.description}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-600">
                      {t("ecarts.discrepancy")}
                    </span>
                    <p className="text-sm font-semibold text-red-600">
                      {ecartData.discrepancyValue} (
                      {ecartData.discrepancyPercentage?.toFixed(2)}%)
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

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
              <option value={ADJUSTMENT_TYPE.DAMAGE}>{t("adjustment.damage")}</option>
              <option value={ADJUSTMENT_TYPE.RETURN}>{t("adjustment.return")}</option>
              <option value={ADJUSTMENT_TYPE.LOSS}>{t("adjustment.loss")}</option>
              <option value={ADJUSTMENT_TYPE.ADJUSTMENT}>{t("adjustment.adjustment")}</option>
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
                <CardTitle className="text-sm">{t("ecarts.affected_lots")}</CardTitle>
                <Badge variant="secondary">{totalAffectedQuantity} units</Badge>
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
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[80px]"
            />
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader className="w-4 h-4 mr-2 animate-spin" />}
              {t("ecarts.create_adjustment")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

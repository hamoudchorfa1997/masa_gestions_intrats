import React from "react";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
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
import { Loader } from "lucide-react";
import { useAddJustification } from "@/lib/api/hooks/useEcarts";

interface JustificationFormProps {
  ecartId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

interface JustificationFormData {
  reason: string;
  notes?: string;
}

export default function JustificationForm({
  ecartId,
  open,
  onOpenChange,
  onSuccess,
}: JustificationFormProps) {
  const { t } = useTranslation();
  const { mutateAsync: addJustification, isPending } = useAddJustification();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<JustificationFormData>({
    defaultValues: {
      reason: "",
      notes: "",
    },
  });

  const onSubmit = async (data: JustificationFormData) => {
    try {
      // Get uploaded file URLs
      const supportingDocuments: string[] = [];

      const payload = {
        ecartId,
        reason: data.reason,
        notes: data.notes,
        supportingDocuments,
      };

      await addJustification(payload);

      toast.success(t("ecarts.messages.justification_added"));
      reset();
      onOpenChange(false);
      onSuccess();
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          t("ecarts.messages.justification_failed"),
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{t("ecarts.add_justification")}</DialogTitle>
          <DialogDescription>
            {t("ecarts.submit_justification_description")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Reason */}
          <div>
            <label className="block text-sm font-medium mb-2">
              {t("ecarts.justification_reason")} *
            </label>
            <textarea
              {...register("reason", {
                required: t("validations.required"),
                minLength: {
                  value: 10,
                  message: t("validations.min_length", { min: 10 }),
                },
              })}
              placeholder={t("ecarts.enter_detailed_justification")}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
            />
            {errors.reason && (
              <p className="text-red-600 text-sm mt-1">
                {errors.reason.message}
              </p>
            )}
          </div>

          {/* Supporting Documents */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">
                {t("ecarts.supporting_documents")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                {t("ecarts.document_upload_placeholder")}
              </p>
              <p className="text-xs text-gray-500 mt-2">
                {t("ecarts.supported_formats")}: PDF, PNG, JPG, DOC, DOCX
              </p>
            </CardContent>
          </Card>

          {/* Additional Notes */}
          <div>
            <label className="block text-sm font-medium mb-2">
              {t("ecarts.additional_notes")}
            </label>
            <textarea
              {...register("notes")}
              placeholder={t("ecarts.enter_additional_notes")}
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
              {t("ecarts.submit_justification")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

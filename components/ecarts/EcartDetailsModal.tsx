import React from "react";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IEcart } from "@/lib/api/services/ecarts";
import {
  getStatusColor,
  getStatusLabel,
  getTypeShortLabel,
  formatDiscrepancyPercentage,
  formatDateDisplay,
  getSeverityLevel,
  getSeverityColor,
  getAdjustmentTypeLabel,
} from "@/lib/ecarts-utils";

interface EcartDetailsModalProps {
  ecart: IEcart;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRefresh: () => void;
}

export default function EcartDetailsModal({
  ecart,
  open,
  onOpenChange,
  onRefresh,
}: EcartDetailsModalProps) {
  const { t } = useTranslation();
  const severity = getSeverityLevel(ecart.discrepancyPercentage);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[80vw] max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t("ecarts.ecart_details")}</DialogTitle>
          <DialogDescription>{ecart._id}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {t("common.information")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm font-medium text-gray-600">
                    {t("common.status")}
                  </span>
                  <div className="mt-1">
                    <Badge className={getStatusColor(ecart.status)}>
                      {t(getStatusLabel(ecart.status))}
                    </Badge>
                  </div>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">
                    {t("ecarts.type")}
                  </span>
                  <p className="text-sm mt-1">
                    {getTypeShortLabel(ecart.type)}
                  </p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">
                    {t("ecarts.severity")}
                  </span>
                  <div className="mt-1">
                    <Badge className={getSeverityColor(severity)}>
                      {t(`severity.${severity}`)}
                    </Badge>
                  </div>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">
                    {t("ecarts.reference_document")}
                  </span>
                  <p className="text-sm mt-1">{ecart.referenceDocumentType}</p>
                </div>
              </div>

              {/* Description */}
              <div>
                <span className="text-sm font-medium text-gray-600">
                  {t("ecarts.description")}
                </span>
                <p className="text-sm mt-1">{ecart.description}</p>
              </div>

              {ecart.details && (
                <div>
                  <span className="text-sm font-medium text-gray-600">
                    {t("ecarts.details")}
                  </span>
                  <p className="text-sm mt-1 bg-gray-50 p-2 rounded">
                    {ecart.details}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Discrepancy Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {t("ecarts.discrepancy")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-blue-50 p-3 rounded">
                  <span className="text-sm text-gray-600">
                    {t("ecarts.expected_value")}
                  </span>
                  <p className="text-lg font-semibold text-blue-600 mt-1">
                    {ecart.expectedValue}
                  </p>
                </div>
                <div className="bg-orange-50 p-3 rounded">
                  <span className="text-sm text-gray-600">
                    {t("ecarts.actual_value")}
                  </span>
                  <p className="text-lg font-semibold text-orange-600 mt-1">
                    {ecart.actualValue}
                  </p>
                </div>
                <div className="bg-red-50 p-3 rounded">
                  <span className="text-sm text-gray-600">
                    {t("ecarts.discrepancy_value")}
                  </span>
                  <p className="text-lg font-semibold text-red-600 mt-1">
                    {ecart.discrepancyValue}
                    <span className="text-sm ml-2">
                      (
                      {formatDiscrepancyPercentage(ecart.discrepancyPercentage)}
                      )
                    </span>
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="general" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="general">{t("common.general")}</TabsTrigger>
              <TabsTrigger value="justifications">
                {t("ecarts.justifications")} (
                {ecart.justifications?.length || 0})
              </TabsTrigger>
              <TabsTrigger value="adjustment">
                {t("ecarts.stock_adjustment")}
              </TabsTrigger>
              <TabsTrigger value="history">{t("common.history")}</TabsTrigger>
            </TabsList>

            {/* General Tab */}
            <TabsContent value="general">
              <Card>
                <CardContent className="pt-6 space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-sm font-medium text-gray-600">
                        {t("common.created_by")}
                      </span>
                      <p className="text-sm mt-1">{ecart.createdBy.fullName}</p>
                      <p className="text-xs text-gray-500">
                        {ecart.createdBy.email}
                      </p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-600">
                        {t("common.created_at")}
                      </span>
                      <p className="text-sm mt-1">
                        {formatDateDisplay(ecart.createdAt)}
                      </p>
                    </div>
                  </div>

                  {ecart.validatedBy && (
                    <div className="grid grid-cols-2 gap-4 border-t pt-4">
                      <div>
                        <span className="text-sm font-medium text-gray-600">
                          {t("common.validated_by")}
                        </span>
                        <p className="text-sm mt-1">
                          {ecart.validatedBy.fullName}
                        </p>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-gray-600">
                          {t("common.validated_at")}
                        </span>
                        <p className="text-sm mt-1">
                          {ecart.validatedAt &&
                            formatDateDisplay(ecart.validatedAt)}
                        </p>
                      </div>
                    </div>
                  )}

                  {ecart.productId && (
                    <div className="border-t pt-4">
                      <span className="text-sm font-medium text-gray-600">
                        {t("product.product")}
                      </span>
                      <p className="text-sm mt-1">{ecart.productId.name}</p>
                    </div>
                  )}

                  {ecart.entrepotId && (
                    <div>
                      <span className="text-sm font-medium text-gray-600">
                        {t("warehouse.warehouse")}
                      </span>
                      <p className="text-sm mt-1">{ecart.entrepotId.name}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Justifications Tab */}
            <TabsContent value="justifications">
              <div className="space-y-3">
                {ecart.justifications && ecart.justifications.length > 0 ? (
                  ecart.justifications.map((justification, index) => (
                    <Card key={index}>
                      <CardContent className="pt-6">
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="font-medium">
                              {justification.submittedBy.fullName}
                            </span>
                            <span className="text-sm text-gray-500">
                              {formatDateDisplay(justification.submittedAt)}
                            </span>
                          </div>
                          <p className="text-sm text-gray-700 font-medium">
                            {t("ecarts.reason")}
                          </p>
                          <p className="text-sm text-gray-600">
                            {justification.reason}
                          </p>
                          {justification.notes && (
                            <>
                              <p className="text-sm text-gray-700 font-medium mt-2">
                                {t("common.notes")}
                              </p>
                              <p className="text-sm text-gray-600">
                                {justification.notes}
                              </p>
                            </>
                          )}
                          {justification.supportingDocuments.length > 0 && (
                            <div className="text-xs text-blue-600 mt-2">
                              📎 {justification.supportingDocuments.length}{" "}
                              {t("ecarts.documents")}
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">
                    {t("ecarts.no_justifications")}
                  </p>
                )}
              </div>
            </TabsContent>

            {/* Stock Adjustment Tab */}
            <TabsContent value="adjustment">
              {ecart.stockAdjustment ? (
                <Card>
                  <CardContent className="pt-6 space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-sm font-medium text-gray-600">
                          {t("ecarts.adjustment_type")}
                        </span>
                        <p className="text-sm mt-1">
                          {t(
                            getAdjustmentTypeLabel(ecart.stockAdjustment.type),
                          )}
                        </p>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-gray-600">
                          {t("common.quantity")}
                        </span>
                        <p className="text-sm font-semibold text-red-600 mt-1">
                          {ecart.stockAdjustment.affectedLots?.reduce(
                            (sum, lot) => sum + lot.quantity,
                            0,
                          ) || 0}{" "}
                          units
                        </p>
                      </div>
                    </div>

                    {ecart.stockAdjustment.notes && (
                      <div className="border-t pt-4">
                        <span className="text-sm font-medium text-gray-600">
                          {t("common.notes")}
                        </span>
                        <p className="text-sm mt-1">
                          {ecart.stockAdjustment.notes}
                        </p>
                      </div>
                    )}

                    <div className="border-t pt-4">
                      <span className="text-sm font-medium text-gray-600">
                        {t("ecarts.adjusted_by")}
                      </span>
                      <p className="text-sm mt-1">
                        {ecart.stockAdjustment.adjustedBy.fullName}
                      </p>
                    </div>

                    <div>
                      <span className="text-sm font-medium text-gray-600">
                        {t("ecarts.adjusted_at")}
                      </span>
                      <p className="text-sm mt-1">
                        {formatDateDisplay(ecart.stockAdjustment.adjustedAt)}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <p className="text-sm text-gray-500">
                  {t("ecarts.no_stock_adjustment")}
                </p>
              )}
            </TabsContent>

            {/* History Tab */}
            <TabsContent value="history">
              <div className="space-y-3">
                {ecart.statusHistory && ecart.statusHistory.length > 0 ? (
                  ecart.statusHistory.map((history, index) => (
                    <Card key={index}>
                      <CardContent className="pt-6">
                        <div className="flex justify-between items-start">
                          <div>
                            <Badge
                              className={getStatusColor(
                                history.status as
                                  | "PENDING"
                                  | "JUSTIFIED"
                                  | "VALIDATED"
                                  | "RESOLVED"
                                  | "REJECTED",
                              )}>
                              {t(getStatusLabel(history.status))}
                            </Badge>
                            <p className="text-sm text-gray-600 mt-2">
                              {history.changedBy.fullName}
                            </p>
                            {history.reason && (
                              <p className="text-sm text-gray-500 mt-1">
                                {t("ecarts.reason")}: {history.reason}
                              </p>
                            )}
                          </div>
                          <span className="text-sm text-gray-500">
                            {formatDateDisplay(history.changedAt)}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">
                    {t("ecarts.no_history")}
                  </p>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}

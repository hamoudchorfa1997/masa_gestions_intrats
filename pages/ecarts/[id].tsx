import React, { useEffect, useState } from "react";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { useRouter } from "next/router";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader, ArrowLeft, Edit, FileText } from "lucide-react";
import EcartDetailsModal from "@/components/ecarts/EcartDetailsModal";

function EcartDetailPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id } = router.query;
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  // Fetch ecart details
  const {
    data: ecartData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["ecart", id],
    queryFn: async () => {
      if (!id) return null;
      const response = await axios.get(`/api/ecarts/${id}`);
      return response.data.data;
    },
    enabled: !!id,
  });

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      PENDING: "bg-yellow-100 text-yellow-800",
      JUSTIFIED: "bg-blue-100 text-blue-800",
      VALIDATED: "bg-purple-100 text-purple-800",
      RESOLVED: "bg-green-100 text-green-800",
      REJECTED: "bg-red-100 text-red-800",
    };
    return colorMap[status] || "bg-gray-100 text-gray-800";
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!ecartData) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          {t("back")}
        </Button>
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-gray-500">{t("ecart_not_found")}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t("back")}
          </Button>
          <h1 className="text-3xl font-bold">{t("ecart_details")}</h1>
        </div>
        <Badge className={getStatusColor(ecartData.status)}>
          {ecartData.status}
        </Badge>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Button onClick={() => setShowDetailsModal(true)} variant="outline">
          <FileText className="w-4 h-4 mr-2" />
          {t("view_full_details")}
        </Button>
      </div>

      {/* Quick Information */}
      <Card>
        <CardHeader>
          <CardTitle>{t("information")}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-600">
              {t("type")}
            </label>
            <p className="text-sm mt-1">{ecartData.type}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600">
              {t("description")}
            </label>
            <p className="text-sm mt-1">{ecartData.description}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600">
              {t("reference_document")}
            </label>
            <p className="text-sm mt-1">{ecartData.referenceDocumentType}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600">
              {t("created_at")}
            </label>
            <p className="text-sm mt-1">
              {new Date(ecartData.createdAt).toLocaleString()}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Discrepancy */}
      <Card>
        <CardHeader>
          <CardTitle>{t("discrepancy_analysis")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <label className="text-sm text-gray-600">
                {t("expected_value")}
              </label>
              <p className="text-2xl font-bold text-blue-600 mt-2">
                {ecartData.expectedValue}
              </p>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg">
              <label className="text-sm text-gray-600">
                {t("actual_value")}
              </label>
              <p className="text-2xl font-bold text-orange-600 mt-2">
                {ecartData.actualValue}
              </p>
            </div>
            <div className="bg-red-50 p-4 rounded-lg">
              <label className="text-sm text-gray-600">
                {t("discrepancy_value")}
              </label>
              <p className="text-2xl font-bold text-red-600 mt-2">
                {ecartData.discrepancyValue}
                <span className="text-sm ml-2">
                  ({ecartData.discrepancyPercentage?.toFixed(2)}%)
                </span>
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Justifications */}
      <Card>
        <CardHeader>
          <CardTitle>
            {t("justifications")} ({ecartData.justifications?.length || 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {ecartData.justifications && ecartData.justifications.length > 0 ? (
            <div className="space-y-4">
              {ecartData.justifications.map(
                (justification: any, index: number) => (
                  <div key={index} className="bg-gray-50 p-4 rounded-lg border">
                    <div className="flex justify-between mb-2">
                      <span className="font-medium">
                        {justification.submittedBy?.fullName}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(justification.submittedAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700">
                      {justification.reason}
                    </p>
                    {justification.supportingDocuments?.length > 0 && (
                      <div className="text-xs text-blue-600 mt-2">
                        📎 {justification.supportingDocuments.length}{" "}
                        {t("documents")}
                      </div>
                    )}
                  </div>
                ),
              )}
            </div>
          ) : (
            <p className="text-sm text-gray-500">{t("no_justifications")}</p>
          )}
        </CardContent>
      </Card>

      {/* Modal */}
      {showDetailsModal && (
        <EcartDetailsModal
          ecart={ecartData}
          open={showDetailsModal}
          onOpenChange={setShowDetailsModal}
          onRefresh={() => refetch()}
        />
      )}
    </div>
  );
}

export const getStaticProps = async (context: GetStaticPropsContext) => {
  const { locale } = context;

  return {
    props: {
      ...(await serverSideTranslations(locale ?? "en", ["common", "ecarts"])),
    },
    revalidate: 60,
  };
};

export const getStaticPaths = () => {
  return {
    paths: [],
    fallback: "blocking",
  };
};

export default withAppLayout({
  headerTitle: (t) => t("ecart_details"),
})(EcartDetailPage);

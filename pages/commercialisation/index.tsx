import { withAppLayout } from "@/components/layout/withAppLayout";
import { Table } from "@/components/tables";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useCommercialisation } from "@/lib/api/hooks/useCommercialisation";

function Commercialisation() {
  const { t } = useTranslation();
  const { data, isLoading } = useCommercialisation();
  const [pageSize, setPageSize] = React.useState(10);
  const [page, setPage] = React.useState(1);

  const columns = [
    {
      header: t("beneficiaires.nni"),
      accessorKey: "beneficiaireId.nni",
      cell: ({ row }: any) => row.original?.beneficiaireId?.nni || "-",
    },
    {
      header: t("beneficiaires.fullName"),
      accessorKey: "beneficiaireId.nomComplet",
      cell: ({ row }: any) =>
        row.original?.beneficiaireId?.nameFr &&
        row.original?.beneficiaireId?.fatherNameFr
          ? `${row.original.beneficiaireId.nameFr} ${row.original.beneficiaireId.fatherNameFr}`
          : "-",
    },
    {
      header: t("beneficiaires.phone"),
      accessorKey: "beneficiaireId.phoneNumber",
      cell: ({ row }: any) => row.original?.beneficiaireId?.phoneNumber || "-",
    },
    {
      header: "Centre",
      accessorKey: "centreId.name",
      cell: ({ row }: any) => row.original?.centreId?.name || "-",
    },
    {
      header: "Produits alloués",
      accessorKey: "productsAllocated",
      cell: ({ row }: any) => {
        const products = row.original?.productsAllocated || [];
        return products.length > 0
          ? products.map((p: any) => p.productId?.name).join(", ")
          : "-";
      },
    },
  ];

  const beneficiairesData = useMemo(() => {
    return data?.beneficiaires || [];
  }, [data]);

  const paginationData = useMemo(() => {
    const total = beneficiairesData.length;
    const totalPages = Math.ceil(total / pageSize);
    return {
      page,
      pageSize,
      total,
      totalPages,
    };
  }, [beneficiairesData, page, pageSize]);

  // Debug: afficher les données dans la console
  React.useEffect(() => {
    console.log("Données commercialisation:", data);
    console.log("Bénéficiaires:", beneficiairesData);
  }, [data, beneficiairesData]);

  return (
    <div>
      {data?.campaign && (
        <div className="mb-4 p-4 bg-blue-50 rounded-lg">
          <h2 className="text-lg font-semibold">
            List des bénéficiaires ({data.campaign.name})
          </h2>
        </div>
      )}
      <Table
        columns={columns}
        data={beneficiairesData}
        loading={isLoading}
        isSearchable={true}
        useBackendSearch={false}
        pageSizeOptions={[5, 10, 20, 50]}
        pagination={paginationData}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
      />
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.commercialisation"),
})(Commercialisation);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

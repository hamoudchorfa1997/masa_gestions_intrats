import { withAppLayout } from "@/components/layout/withAppLayout";
import { Table } from "@/components/tables";
import { Eye } from "lucide-react";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "next-i18next";
import React from "react";

const data = [
  {
    id: 1,
    nni: "1302345648",
    nomComplet: "Ali Mohamed",
    telephone: "33453454",
    quantiteAllouee: "2,345",
    centre: "Nouakchott",
  },
  {
    id: 2,
    nni: "1302345648",
    nomComplet: "Ali Mohamed",
    telephone: "33453454",
    quantiteAllouee: "2,345",
    centre: "Nouakchott",
  },
  {
    id: 3,
    nni: "1302345648",
    nomComplet: "Ali Mohamed",
    telephone: "33453454",
    quantiteAllouee: "2,345",
    centre: "Nouakchott",
  },
  {
    id: 4,
    nni: "1302345648",
    nomComplet: "Ali Mohamed",
    telephone: "33453454",
    quantiteAllouee: "2,345",
    centre: "Nouakchott",
  },
  {
    id: 5,
    nni: "1302345648",
    nomComplet: "Ali Mohamed",
    telephone: "33453454",
    quantiteAllouee: "2,345",
    centre: "Nouakchott",
  },
  {
    id: 6,
    nni: "1302345648",
    nomComplet: "Ali Mohamed",
    telephone: "33453454",
    quantiteAllouee: "2,345",
    centre: "Nouakchott",
  },
];

function Beneficiaires() {
  const { t } = useTranslation("common");
  
  const columns = [
    {
      header: t("beneficiaires.nni"),
      accessorKey: "nni",
    },
    {
      header: t("beneficiaires.fullName"),
      accessorKey: "nomComplet",
    },
    {
      header: t("beneficiaires.phone"),
      accessorKey: "telephone",
    },
    {
      header: t("beneficiaires.allocatedQuantity"),
      accessorKey: "quantiteAllouee",
      cell: ({ row }: any) => (
        <span className="bg-gray-200 px-3 py-1 rounded text-sm">
          {row.original.quantiteAllouee} ({t("beneficiaires.unit")})
        </span>
      ),
    },
    {
      header: t("beneficiaires.center"),
      accessorKey: "centre",
    },
  ];

  return (
    <div>
      <Table
        columns={columns}
        data={data}
        addNewRowButton={true}
        addNewRowButtonHref="/approvisionnement/beneficiaires/add"
        addNewRowButtonText={t("beneficiaires.add")}
        isSearchable={true}
        pageSizeOptions={[5, 10, 20]}
        pagination={{
          pageSize: 5,
          page: 1,
          total: data.length,
          totalPages: Math.ceil(data.length / 5),
        }}
      />
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.beneficiaires"),
})(Beneficiaires);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

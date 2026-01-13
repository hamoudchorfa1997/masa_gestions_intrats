import { withAppLayout } from "@/components/layout/withAppLayout";
import { Table } from "@/components/tables";
import { Eye } from "lucide-react";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import React, { useMemo, useState } from "react";

// mock approvisionnement data
const data = [
  {
    id: 1,
    numero: "AP-001",
    campagneAgricole: "2023",
    dateLivraison: "2023-01-15",
    status: "Livré",
  },
  {
    id: 2,
    numero: "AP-002",
    campagneAgricole: "2023",
    dateLivraison: "2023-02-20",
    status: "En cours",
  },
  {
    id: 3,
    numero: "AP-003",
    campagneAgricole: "2023",
    dateLivraison: "2023-03-10",
    status: "Annulé",
  },
];

function Approvisionnement() {
  const [pageSize, setPageSize] = useState(2);
  const [page, setPage] = useState(1);

  const columns = [
    {
      header: "Numéro",
      accessorKey: "numero",
    },
    {
      header: "Campagne Agricole",
      accessorKey: "campagneAgricole",
    },
    {
      header: "Date de Livraison",
      accessorKey: "dateLivraison",
    },
    {
      header: "Statut",
      accessorKey: "status",
    },
    {
      header: "Actions",
      accessorKey: "actions",
      cell: ({ row }: any) => (
        <div>
          <button className="bg-gray-200 p-2 rounded-full text-gray-500 mr-2">
            <Eye className="w-5 h-5" />
          </button>
        </div>
      ),
    },
  ];

  const paginationData = useMemo(
    () => ({
      page,
      pageSize,
      total: data.length,
      totalPages: Math.ceil(data.length / pageSize),
    }),
    [page, pageSize]
  );

  // Slice data for current page
  const paginatedData = useMemo(() => {
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return data.slice(startIndex, endIndex);
  }, [page, pageSize]);

  return (
    <div>
      <Table
        columns={columns}
        data={paginatedData}
        addNewRowButton={true}
        addNewRowButtonHref="/approvisionnement/add"
        addNewRowButtonText="Ajouter"
        isSearchable={true}
        pageSizeOptions={[5, 10, 20]}
        pagination={paginationData}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
      />
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.approvisionnement"),
})(Approvisionnement);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

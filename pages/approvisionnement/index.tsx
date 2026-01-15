import { withAppLayout } from "@/components/layout/withAppLayout";
import { Table } from "@/components/tables";
import { Eye } from "lucide-react";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import React, { useState } from "react";

// mock approvisionnement data
// Mock data removed in favor of real API

import {
  useApprovisionnements,
  useDeleteApprovisionnement,
} from "@/lib/api/hooks/useApprovisionnements";
import { format } from "date-fns";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/router";
import { useMemo } from "react";
import { useDebounce } from "use-debounce";

function Approvisionnement() {
  const router = useRouter();
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 500);

  // Reset page when search changes
  React.useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const { data, isLoading } = useApprovisionnements({
    page,
    limit: pageSize,
    search: debouncedSearch,
  });

  const deleteMutation = useDeleteApprovisionnement();

  const handleDelete = async (id: string) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cet approvisionnement ?")) {
      await deleteMutation.mutateAsync(id);
    }
  };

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
      cell: ({ row }: any) =>
        row.original.dateLivraison
          ? format(new Date(row.original.dateLivraison), "dd/MM/yyyy")
          : "-",
    },
    {
      header: "Statut",
      accessorKey: "status",
      cell: ({ row }: any) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            row.original.status === "Livré"
              ? "bg-green-100 text-green-800"
              : row.original.status === "Annulé"
              ? "bg-red-100 text-red-800"
              : "bg-yellow-100 text-yellow-800"
          }`}>
          {row.original.status}
        </span>
      ),
    },
    {
      header: "Actions",
      accessorKey: "actions",
      cell: ({ row }: any) => (
        <div className="flex items-center">
          <button
            onClick={() =>
              router.push(`/approvisionnement/${row.original._id}`)
            }
            className="bg-gray-100 hover:bg-gray-200 p-2 rounded-full text-gray-600 mr-2 transition-colors"
            title="Voir">
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(row.original._id)}
            className="bg-red-50 hover:bg-red-100 p-2 rounded-full text-red-500 transition-colors"
            title="Supprimer">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  const paginationData = useMemo(
    () => ({
      page: data?.pagination.page || 1,
      pageSize: data?.pagination.limit || 10,
      total: data?.pagination.total || 0,
      totalPages: data?.pagination.totalPages || 0,
    }),
    [data]
  );

  return (
    <div>
      <Table
        columns={columns}
        data={data?.data || []}
        loading={isLoading}
        addNewRowButton={true}
        addNewRowButtonHref="/approvisionnement/add"
        addNewRowButtonText="Ajouter"
        isSearchable={true}
        onSearchChange={setSearch}
        pageSizeOptions={[5, 10, 20, 50]}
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

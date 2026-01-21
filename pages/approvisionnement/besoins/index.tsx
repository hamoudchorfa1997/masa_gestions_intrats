import { withAppLayout } from "@/components/layout/withAppLayout";
import { Table } from "@/components/tables";
import { Edit2Icon, Eye } from "lucide-react";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useState } from "react";

import { useBesoins, useDeleteBesoin } from "@/lib/api/hooks/useBesoin";
import { format } from "date-fns";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/router";
import { useMemo } from "react";
import { useDebounce } from "use-debounce";
import React from "react";

import { useCampagnes } from "@/lib/api/hooks/useCampagnes";
import { useProducts } from "@/lib/api/hooks/useProduct";
import { useTranslation } from "react-i18next";

function Besoins() {
  const router = useRouter();
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 500);
  // Reset page when search changes
  React.useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  // Fetch launched campaigns (besoins with CAAM_SENT status)
  const { data: besoins, isLoading } = useBesoins({
    page,
    limit: pageSize,
    search: debouncedSearch,
  });
  const { data: campaigns, isLoading: isLoadingCampaigns } = useCampagnes();
  const { data: products, isLoading: isLoadingProducts } = useProducts();
  const deleteMutation = useDeleteBesoin();
  console.log("Besoins data:", besoins);
  console.log("Campaign:", campaigns);
  const handleDelete = async (id: string) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer ce besoin ?")) {
      await deleteMutation.mutateAsync(id);
    }
  };

  const columns = [
    {
      header: t("campaign.campagnes"),
      accessorKey: "campaign.name",
      cell: ({ row }: any) => row.original.campaign?.name ?? "-",
    },
    {
      header: t("besoins.products"),
      accessorKey: "products",
      cell: ({ row }: any) => {
        const products = row.original.products;
        if (!products?.length) return "-";

        return (
          <ul className="list-disc ml-4">
            {products.map((p: any, i: number) => (
              <li key={i}>
                {p.product?.name} : {p.quantity}
              </li>
            ))}
          </ul>
        );
      },
    },
    {
      header: t("besoins.deliveryDeadline"),
      accessorKey: "deliveryDeadlineAt",
      cell: ({ row }: any) =>
        row.original.deliveryDeadlineAt
          ? format(new Date(row.original.deliveryDeadlineAt), "dd/MM/yyyy")
          : "-",
    },
    {
      header: t("besoins.status"),
      accessorKey: "status",
    },
    {
      header: t("actions.actions"),
      accessorKey: "_id",
      cell: ({ row }: any) => (
        <div className="flex gap-2">
          <button
            onClick={() =>
              router.push(`/approvisionnement/besoins/${row.original._id}/edit`)
            }
            className="bg-gray-100 hover:bg-gray-200 p-2 rounded-full text-gray-600 transition-colors"
            title="Voir"
          >
            <Edit2Icon className="w-4 h-4" />
          </button>

          <button
            onClick={() => handleDelete(row.original._id)}
            className="text-red-600 hover:text-red-800"
            title={t("delete")}
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  const paginationData = useMemo(
    () => ({
      page: besoins?.pagination.page || 1,
      pageSize: besoins?.pagination.limit || 10,
      total: besoins?.pagination.total || 0,
      totalPages: besoins?.pagination.totalPages || 0,
    }),
    [besoins]
  );

  return (
    <div>
      <Table
        columns={columns}
        data={besoins?.data || []}
        loading={isLoading}
        isSearchable={true}
        onSearchChange={setSearch}
        searchValue={search}
        useBackendSearch={true}
        addNewRowButton={true}
        addNewRowButtonHref="/approvisionnement/besoins/add"
        addNewRowButtonText={t("common.add")}
        pageSizeOptions={[5, 10, 20, 50]}
        pagination={paginationData}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
      />
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.besoins"),
})(Besoins);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

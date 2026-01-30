import * as React from "react";
import { Table } from "@tanstack/react-table";
import { useTranslation } from "react-i18next";
import { FaArrowRightLong, FaArrowLeftLong } from "react-icons/fa6";
import { useRouter } from "next/router";

interface TablePaginationProps<TData> {
  table: Table<TData>;
  pageSizeOptions?: number[];
  externalPagination?: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
}

export function TablePagination<TData>({
  table,
  externalPagination,
  onPageChange,
}: TablePaginationProps<TData>) {
  const { t } = useTranslation();

  const { locale } = useRouter();

  const currentPage =
    externalPagination?.page ||
    (table.getState().pagination?.pageIndex ?? 0) + 1;
  const pageSize =
    externalPagination?.pageSize ||
    table.getState()?.pagination?.pageSize ||
    10;
  const totalItems =
    externalPagination?.total || table.getFilteredRowModel().rows.length;
  const totalPages =
    externalPagination?.totalPages || table?.getPageCount() || 1;

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    if (onPageChange) {
      onPageChange(page);
    } else {
      table.setPageIndex(page - 1);
    }
  };

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="flex justify-between items-center mt-8 text-sm text-gray-500 border-t pt-4">
      <div>
        {totalItems} {t("items")}
      </div>
      <div className="flex gap-2 items-center">
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="h-8 w-8 flex items-center justify-center rounded hover:bg-gray-100 disabled:opacity-50"
        >
          {locale === "ar" ? <FaArrowRightLong /> : <FaArrowLeftLong />}
        </button>

        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
          // Simple pagination logic for now, can be expanded if many pages
          if (totalPages > 7) {
            // Show first, last, current, and surrounding
            if (
              page === 1 ||
              page === totalPages ||
              (page >= currentPage - 1 && page <= currentPage + 1)
            ) {
              return (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`h-8 w-8 flex items-center justify-center rounded ${
                    currentPage === page
                      ? "bg-[#1A4D45] text-white"
                      : "hover:bg-gray-100"
                  }`}
                >
                  {page}
                </button>
              );
            } else if (page === currentPage - 2 || page === currentPage + 2) {
              return (
                <span key={page} className="px-1">
                  ...
                </span>
              );
            }
            return null;
          }

          return (
            <button
              key={page}
              onClick={() => handlePageChange(page)}
              className={`h-8 w-8 flex items-center justify-center rounded ${
                currentPage === page
                  ? "bg-[#1A4D45] text-white"
                  : "hover:bg-gray-100"
              }`}
            >
              {page}
            </button>
          );
        })}

        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="h-8 w-8 flex items-center justify-center rounded hover:bg-gray-100 disabled:opacity-50"
        >
          {locale === "ar" ? <FaArrowLeftLong /> : <FaArrowRightLong />}
        </button>
      </div>
    </div>
  );
}

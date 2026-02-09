import * as React from "react";
import {
  ColumnDef,
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table";

import { useTranslation } from "react-i18next";
import { FilterConfig, TableToolbar } from "@/components/tables/TableToolbar";
import { TablePagination } from "@/components/tables/TablePagination";
import EmptyStateComponent from "@/components/tables/EmptyStateComponent";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/router";
import { Permission } from "@/types/permissions";
declare module "@tanstack/react-table" {
  interface ColumnMeta<TData, TValue> {
    colSpan?: number;
    headerClassName?: string;
    cellClassName?: string;
  }
}

export interface TableProps<TData> {
  data: TData[];
  columns: ColumnDef<TData>[];
  onSortChange?: (sortBy: string, sortOrder: "asc" | "desc") => void;
  pagination?: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  // Feature toggles
  isSearchable?: boolean;

  // Search configuration
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;

  // Backend search configuration
  useBackendSearch?: boolean;
  searchDebounceMs?: number;

  // Pagination configuration
  pageSizeOptions?: number[];
  initialPageSize?: number;

  // Empty state configuration
  emptyStateMessage?: string;
  emptyStateComponent?: React.ReactNode;

  // Loading state
  loading?: boolean;
  loadingComponent?: React.ReactNode;

  // Custom toolbar content
  toolbarContent?: React.ReactNode;
  // Table styling
  className?: string;
  containerClassName?: string;
  filters?: FilterConfig[];
  // Event handlers
  onRowClick?: (row: any) => void;
  onRowSelectionChange?: (selectedRows: any[]) => void;

  // Add new row button
  addNewRowButton?: boolean;
  addNewRowButtonHref?: string;
  addNewRowButtonText?: string;
  onAddNewRow?: () => void;
  addNewRowButtonPermission?: Permission;
  // Action configuration
  enableActions?: boolean;
  actionsColumnHeader?: string;
  actionsColumnWidth?: string;
  noGrid?: boolean;
  isFilterable?: boolean;
  isColumnVisibilityEnabled?: boolean;
  isRowSelectionEnabled?: boolean;
}

export function Table<TData>({
  data,
  columns,
  isSearchable = true,
  pagination,
  onPageChange,
  onPageSizeChange,
  searchPlaceholder,
  searchValue: controlledSearchValue,
  onSearchChange,
  useBackendSearch = false,
  pageSizeOptions = [10, 20, 30, 40, 50],
  initialPageSize = 10,
  emptyStateMessage = "no_results_found",
  emptyStateComponent = <EmptyStateComponent />,
  loading = false,
  loadingComponent,
  toolbarContent,
  className,
  containerClassName,
  onRowClick,
  addNewRowButtonPermission,
  addNewRowButton = false,
  addNewRowButtonHref = "",
  addNewRowButtonText = "",
  onAddNewRow,
  isFilterable = false,
  isColumnVisibilityEnabled = true,
  isRowSelectionEnabled = false,
  filters = [],
}: TableProps<TData>) {
  const { t } = useTranslation();
  const [globalFilter, setGlobalFilter] = React.useState("");
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    [],
  );
  const [columnVisibility, setColumnVisibility] = React.useState({});
  const [rowSelection, setRowSelection] = React.useState({});
  const { locale } = useRouter();

  // Use controlled or internal search value
  const searchValue =
    controlledSearchValue !== undefined ? controlledSearchValue : globalFilter;

  const handleSearchChange = React.useCallback(
    (value: string) => {
      if (onSearchChange) {
        onSearchChange(value);
      } else {
        setGlobalFilter(value);
      }
    },
    [onSearchChange],
  );

  // Automatically add actions column if enabled
  const enhancedColumns = React.useMemo(() => {
    return columns;
  }, [columns]);

  // Memoize the table configuration
  const tableConfig = React.useMemo(
    () => ({
      data,
      columns: enhancedColumns,
      manualPagination: !!pagination,
      state: {
        globalFilter: isSearchable && !useBackendSearch ? searchValue : "",
        columnFilters: isFilterable ? columnFilters : [],
        pagination: pagination
          ? {
              pageIndex: pagination.page - 1,
              pageSize: pagination.pageSize,
            }
          : {
              pageIndex: 0,
              pageSize: initialPageSize,
            },
      },
      enableColumnFilters: isFilterable && !useBackendSearch,
      enableGlobalFilter: isSearchable && !useBackendSearch,

      onGlobalFilterChange:
        isSearchable && !useBackendSearch ? setGlobalFilter : undefined,
      onColumnFiltersChange:
        isFilterable && !useBackendSearch ? setColumnFilters : undefined,
      onColumnVisibilityChange: isColumnVisibilityEnabled
        ? setColumnVisibility
        : undefined,
      onRowSelectionChange: isRowSelectionEnabled ? setRowSelection : undefined,
      getCoreRowModel: getCoreRowModel(),
      getFilteredRowModel:
        isSearchable && !useBackendSearch ? getFilteredRowModel() : undefined,
      getPaginationRowModel: getPaginationRowModel(),
      initialState: {
        pagination: {
          pageSize: initialPageSize,
        },
      },
      onPaginationChange: (updater: any) => {
        if (typeof updater === "function") {
          const newState = updater(
            pagination
              ? {
                  pageIndex: pagination.page - 1,
                  pageSize: pagination.pageSize,
                }
              : { pageIndex: 0, pageSize: initialPageSize },
          );

          if (newState.pageIndex + 1 !== pagination?.page) {
            onPageChange?.(newState.pageIndex + 1);
          }
          if (newState.pageSize !== pagination?.pageSize) {
            onPageSizeChange?.(newState.pageSize);
          }
        }
      },
    }),
    [
      data,
      enhancedColumns,
      searchValue,
      isSearchable,
      initialPageSize,
      useBackendSearch,
      pagination,
      onPageChange,
      onPageSizeChange,
    ],
  );

  const table = useReactTable(tableConfig);

  return (
    <div className={`bg-white p-6 min-h-[600px] ${containerClassName || ""}`}>
      {/* Toolbar */}
      {(isSearchable ||
        toolbarContent ||
        addNewRowButton ||
        filters.length > 0) &&
        (toolbarContent || filters.length > 0) && (
          <TableToolbar
            table={table}
            searchValue={searchValue}
            onSearchChange={handleSearchChange}
            searchPlaceholder={t("searchPlaceholder")}
            showSearch={isSearchable}
            showColumnVisibility={isColumnVisibilityEnabled}
            addNewRowButton={addNewRowButton}
            addNewRowButtonHref={addNewRowButtonHref}
            addNewRowButtonText={addNewRowButtonText}
            addNewRowButtonPermission={addNewRowButtonPermission}
            onAddNewRow={onAddNewRow}
            filters={filters}
          >
            {toolbarContent}
          </TableToolbar>
        )}

      {/* Table Structure */}
      <div className="overflow-x-auto w-full border-t border-gray-100">
        <table
          className={`w-full text-sm ${
            locale === "ar" ? "text-right" : "text-left"
          }`}
        >
          <thead className="bg-[#F4F4F4] text-gray-600 font-medium">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <th
                      key={header.id}
                      className={`px-6 py-3 whitespace-nowrap ${
                        // @ts-ignore
                        header.column.columnDef.meta?.headerClassName || ""
                      }`}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              loadingComponent ? (
                <tr>
                  <td
                    colSpan={table.getVisibleFlatColumns().length}
                    className="p-4 text-center"
                  >
                    {loadingComponent}
                  </td>
                </tr>
              ) : (
                Array.from({ length: 5 }).map((_, index) => (
                  <tr key={`loader-${index}`}>
                    {table.getVisibleFlatColumns().map((column) => (
                      <td key={column.id} className="px-6 py-4 align-middle">
                        <Skeleton className="h-4 w-full" />
                      </td>
                    ))}
                  </tr>
                ))
              )
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className={`hover:bg-gray-50 transition-colors ${
                    onRowClick ? "cursor-pointer" : ""
                  }`}
                  onClick={() => onRowClick?.(row.original)}
                >
                  {row.getVisibleCells().map((cell) => {
                    return (
                      <td
                        key={cell.id}
                        className={`px-6 py-4 align-middle ${
                          // @ts-ignore
                          cell.column.columnDef.meta?.cellClassName || ""
                        }`}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={table.getVisibleFlatColumns().length}
                  className="p-8 text-center text-gray-500"
                >
                  {emptyStateComponent || t(emptyStateMessage)}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {!loading && (
        <TablePagination
          table={table}
          pageSizeOptions={pageSizeOptions}
          externalPagination={pagination}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      )}
    </div>
  );
}

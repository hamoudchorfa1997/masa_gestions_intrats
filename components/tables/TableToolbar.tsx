import * as React from "react";
import { Table } from "@tanstack/react-table";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { DatePickerFilter } from "../ui/date-picker-filter";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { GradientButton } from "@/components/forms";
import Link from "next/link";
import { ListFilter, Plus } from "lucide-react";

import { Restricted } from "@/components/restricted/Restricted";
import { Permission } from "@/types/permissions";
import { useTranslation } from "react-i18next";

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterConfig {
  key: string;
  placeholder: string;
  options?: FilterOption[];
  value?: string;
  onValueChange: (value: string) => void;
  width?: string;
  showAllOption?: boolean;
  allOptionLabel?: string;
  type?: "select" | "date";
}

interface TableToolbarProps<TData> {
  table: Table<TData>;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  showSearch?: boolean;
  showColumnVisibility?: boolean;
  children?: React.ReactNode;
  addNewRowButton?: boolean;
  addNewRowButtonHref?: string;
  addNewRowButtonText?: string;
  onAddNewRow?: () => void;
  addNewRowButtonPermission?: Permission;
  filters?: FilterConfig[];
  useBackendSearch?: boolean;
  searchDebounceMs?: number;
}

export function TableToolbar<TData>({
  table,
  searchValue = "",
  onSearchChange,
  searchPlaceholder = "Search...",
  showSearch = true,
  showColumnVisibility = true,
  children,
  addNewRowButton = false,
  addNewRowButtonHref = "#",
  addNewRowButtonText = "Add New",
  onAddNewRow,
  addNewRowButtonPermission,
  filters = [],
}: TableToolbarProps<TData>) {
  const { t } = useTranslation();
  const renderFilter = (filter: FilterConfig, index: number) => {
    if (filter.type === "date") {
      return (
        <div className="mx-2" key={filter.key + index}>
          <DatePickerFilter
            value={filter.value}
            onChange={filter.onValueChange}
            placeholder={filter.placeholder}
            className={filter.width}
          />
        </div>
      );
    }

    return (
      <div className="mx-2">
        <Select
          key={filter.key + index}
          value={filter.value ?? "all"}
          onValueChange={(value) => {
            // Handle "all" option by passing empty string
            const filterValue = value === "all" ? "" : value;
            filter.onValueChange(filterValue);
          }}
        >
          <SelectTrigger
            className={`${
              filter.width || "w-40"
            }  hover:border-[#D8DFE7] focus:border-[#D8DFE7] focus:ring-0 focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none data-[state=open]:border-[#D8DFE7] !border-[#D8DFE7] !outline-none`}
          >
            <SelectValue placeholder={filter.placeholder} />
          </SelectTrigger>
          <SelectContent>
            {filter.showAllOption !== false && (
              <SelectItem value="all">
                {t(
                  filter.allOptionLabel ||
                    `Tous les ${filter.placeholder.toLowerCase()}`,
                )}
              </SelectItem>
            )}
            {filter.options?.map((option, index) => (
              <SelectItem key={option.value + index} value={option.value}>
                {t(option.label)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  };

  return (
    <div className="grid gap-4 md:flex items-center justify-between p-3 border-t border-gray-100 bg-white rounded-t-lg shadow-md  shadow-[#F0F4F2]/10">
      <div className="flex items-center space-x-2">
        {showSearch && (
          <Input
            placeholder={searchPlaceholder}
            value={searchValue}
            onChange={(e) => onSearchChange?.(e.target.value)}
            className="max-w-xs h-9 text-xs focus:border-[#D8DFE7] focus:ring-0 focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none !border-[#D8DFE7] !outline-none"
          />
        )}

        {/* Render filters from props - Hidden on mobile */}
        <div className="hidden md:flex items-center space-x-2">
          {filters.map(renderFilter, 0)}
        </div>

        {/* Legacy children support - can be removed once all components are migrated */}
        {children}

        {showColumnVisibility && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <div className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm p-1 font-bold text-[#787486] cursor-pointer">
                <ListFilter className="w-8 h-8" />
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[200px]">
              {table
                .getAllColumns()
                .filter((column) => column.getCanHide())
                .map((column) => {
                  return (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      className="capitalize"
                      checked={column.getIsVisible()}
                      onCheckedChange={(value) =>
                        column.toggleVisibility(!!value)
                      }
                    >
                      {t(column.id)}
                    </DropdownMenuCheckboxItem>
                  );
                })}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
      {addNewRowButton && (
        <Restricted permission={addNewRowButtonPermission}>
          <div className="flex justify-end ">
            {onAddNewRow ? (
              <GradientButton rounded={false} size="sm" onClick={onAddNewRow}>
                <Plus className="w-4 h-4 mr-1" />
                {addNewRowButtonText}
              </GradientButton>
            ) : (
              <Link href={addNewRowButtonHref}>
                <GradientButton rounded={false} size="sm">
                  <Plus className="w-4 h-4 mr-1" />
                  {addNewRowButtonText}
                </GradientButton>
              </Link>
            )}
          </div>
        </Restricted>
      )}
    </div>
  );
}

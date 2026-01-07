import * as React from "react";
import { Table } from "@tanstack/react-table";
import { Button } from "../ui/button";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { useTranslation } from "react-i18next";

interface TableToolbarProps<TData> {
  table: Table<TData>;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  showSearch?: boolean;
  children?: React.ReactNode;
  addNewRowButton?: boolean;
  addNewRowButtonHref?: string;
  addNewRowButtonText?: string;
  onAddNewRow?: () => void;
}

export function TableToolbar<TData>({
  table,
  searchValue = "",
  onSearchChange,
  searchPlaceholder = "Search...",
  showSearch = true,
  children,
  addNewRowButton = false,
  addNewRowButtonHref = "#",
  addNewRowButtonText = "Add New",
  onAddNewRow,
}: TableToolbarProps<TData>) {
  const { t } = useTranslation();

  return (
    <div className="flex justify-between items-center mb-8">
      <div className="relative w-72">
        {showSearch && (
          <>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1A4D45] focus:border-transparent text-sm"
            />
          </>
        )}
      </div>

      <div className="flex items-center gap-2">
        {children}

        {addNewRowButton && (
          <>
            {onAddNewRow ? (
              <Button
                onClick={onAddNewRow}
                className="bg-foreground hover:bg-foreground/90 text-white gap-2">
                <Plus className="h-4 w-4" />
                {addNewRowButtonText}
              </Button>
            ) : (
              <Link href={addNewRowButtonHref}>
                <Button className="bg-foreground hover:bg-foreground/90 text-white gap-2">
                  <Plus className="h-4 w-4" />
                  {addNewRowButtonText}
                </Button>
              </Link>
            )}
          </>
        )}
      </div>
    </div>
  );
}

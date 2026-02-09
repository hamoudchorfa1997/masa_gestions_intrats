import * as React from "react";
import { Table } from "@tanstack/react-table";
import { Button } from "../ui/button";
import Link from "next/link";
import { Plus, Search, ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import { FaFilter } from "react-icons/fa";
import { useRouter } from "next/router";
import Restricted from "../restricted/Restricted";
import { Permission } from "@/types/permissions";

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
  addNewRowButtonPermission?: Permission;
  onAddNewRow?: () => void;
  showFilterColumns?: boolean;
}

export function TableToolbar<TData>({
  table,
  searchValue = "",
  onSearchChange,
  searchPlaceholder,
  showSearch = true,
  children,
  addNewRowButton = false,
  addNewRowButtonHref = "#",
  addNewRowButtonText = "Add New",
  onAddNewRow,
  addNewRowButtonPermission,
  showFilterColumns = true,
}: TableToolbarProps<TData>) {
  const { t } = useTranslation();

  const { locale } = useRouter();
  const [isDropdownOpen, setIsDropdownOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const columns = table.getAllLeafColumns();
  const visibleColumnsCount = columns.filter((col) =>
    col.getIsVisible(),
  ).length;

  return (
    <div className="flex justify-between items-center mb-8">
      <div className="relative flex border border-gray-200 rounded-md shadow-lg z-10">
        {showFilterColumns && (
          <div className="relative" ref={dropdownRef}>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="gap-2 border-0 border-r rounded-none"
            >
              <FaFilter className="w-4 h-4" />
              <span>{t("all")}</span>
              <ChevronDown className="w-4 h-4" />
            </Button>

            {isDropdownOpen && (
              <div className="absolute left-0 top-full mt-2 w-56 bg-white">
                <div className="p-3  flex items-center justify-between">
                  <span className="text-sm font-medium">
                    {t("showHideColumns")}
                  </span>
                </div>

                <div className="max-h-64 overflow-y-auto p-2">
                  {columns.map((column) => (
                    <label
                      key={column.id}
                      className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 rounded cursor-pointer text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={column.getIsVisible()}
                        onChange={(e) => {
                          column.toggleVisibility(e.target.checked);
                        }}
                        className="w-4 h-4 rounded border-gray-300 cursor-pointer checked:text-primary checked:bg-primary"
                      />
                      <span className="truncate">
                        {column.columnDef.header
                          ? typeof column.columnDef.header === "string"
                            ? column.columnDef.header
                            : column.id
                          : column.id}
                      </span>
                    </label>
                  ))}
                </div>

                <div className="border-t  p-2 flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => table.toggleAllColumnsVisible(true)}
                    className="flex-1 text-xs"
                  >
                    {t("showAll")}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => table.toggleAllColumnsVisible(false)}
                    className="flex-1 text-xs"
                  >
                    {t("hideAll")}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
        {showSearch && (
          <div className="relative">
            <Search
              className={` absolute ${
                locale === "ar" ? "right-1" : "left-3"
              } top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400`}
            />
            <input
              type="text"
              placeholder={searchPlaceholder || t("search") + "..."}
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
              className={`w-full ${
                locale === "ar" ? "pr-10" : "pl-10"
              } py-2 text-sm text-gray-900 placeholder-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
            />
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        {children}

        {addNewRowButton && (
          <Restricted permission={addNewRowButtonPermission}>
            <>
              {onAddNewRow ? (
                <Button
                  onClick={onAddNewRow}
                  className="bg-secondary hover:bg-primary/90 text-white gap-2"
                >
                  <Plus className="h-4 w-4" />
                  {addNewRowButtonText}
                </Button>
              ) : (
                <Link href={addNewRowButtonHref}>
                  <Button className="bg-secondary hover:bg-primary/90 text-white gap-2">
                    <Plus className="h-4 w-4" />
                    {addNewRowButtonText}
                  </Button>
                </Link>
              )}
            </>
          </Restricted>
        )}
      </div>
    </div>
  );
}

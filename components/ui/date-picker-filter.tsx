"use client";

import * as React from "react";
import { ChevronDownIcon, X } from "lucide-react";
import { format } from "date-fns";
import { fr, arSA } from "date-fns/locale";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface DatePickerFilterProps {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function DatePickerFilter({
  value,
  onChange,
  placeholder,
  className,
}: DatePickerFilterProps) {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = React.useState(false);
  const [date, setDate] = React.useState<Date | undefined>(
    value ? new Date(value) : undefined,
  );

  // Get locale based on current language
  const getLocale = () => {
    switch (i18n.language) {
      case "fr":
        return fr;
      case "ar":
        return arSA;
      default:
        return fr;
    }
  };

  const currentLocale = getLocale();

  const handleSelect = (selectedDate: Date | undefined) => {
    setDate(selectedDate);
    if (selectedDate) {
      // Format date as YYYY-MM-DD for backend
      const formattedDate = format(selectedDate, "yyyy-MM-dd");
      onChange(formattedDate);
    } else {
      onChange("");
    }
    setOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDate(undefined);
    onChange("");
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-48 justify-between font-normal h-9 text-xs hover:border-[#D8DFE7] focus:border-[#D8DFE7] focus:ring-0 focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none !border-[#D8DFE7] !outline-none",
            !date && "text-muted-foreground",
            i18n.language === "ar" && "flex-row-reverse",
            className,
          )}
        >
          {date
            ? format(date, "dd/MM/yyyy", { locale: currentLocale })
            : placeholder
              ? t(placeholder)
              : t("datePicker.selectDate")}
          {date ? (
            <X
              className="h-4 w-4 opacity-50 hover:opacity-100"
              onClick={handleClear}
            />
          ) : (
            <ChevronDownIcon className="h-4 w-4 opacity-50" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className={cn(
          "w-auto overflow-hidden p-0",
          i18n.language === "ar" && "font-arabic",
        )}
        align="start"
        dir={i18n.language === "ar" ? "rtl" : "ltr"}
      >
        <Calendar
          mode="single"
          selected={date}
          captionLayout="dropdown"
          onSelect={handleSelect}
          locale={currentLocale}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  );
}

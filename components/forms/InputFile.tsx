import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";

interface InputFileProps {
  value?: File | File[] | null;
  onChange: (file: File | File[] | null) => void;
  accept?: string;
  multiple?: boolean;
}

export function InputFile({
  value,
  onChange,
  accept,
  multiple,
}: InputFileProps) {
  const [fileName, setFileName] = useState<string>("");

  useEffect(() => {
    if (!value) return setFileName("");
    setFileName(
      Array.isArray(value) ? value.map((f) => f.name).join(", ") : value.name
    );
  }, [value]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files ? Array.from(event.target.files) : null;
    setFileName(files ? files.map((f) => f.name).join(", ") : "");
    onChange(multiple ? files : files?.[0] || null);
  };
  const { t } = useTranslation();

  return (
    <div className="flex items-center space-x-2">
      <Input
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleFileChange}
      />
      {fileName && (
        <span className="text-sm text-gray-600 truncate">{fileName}</span>
      )}
      {fileName && (
        <Button
          type="button"
          variant="destructive"
          size="sm"
          onClick={() => onChange(multiple ? [] : null)}
        >
          {t("supprimer")}
        </Button>
      )}
    </div>
  );
}

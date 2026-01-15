import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

type Props = {
  name: string;
  label: string;
  children: React.ReactNode;
};

export function FormField({ name, label, children }: Props) {
  const {
    formState: { errors },
  } = useFormContext();
  const { t } = useTranslation();

  const error = errors?.[name]?.message as string | undefined;

  return (
    <div className="flex flex-col gap-1 w-full">
      <label className="text-sm font-medium text-gray-700">{t(label)}</label>

      {children}

      {error && <p className="text-sm text-red-600">{t(error)}</p>}
    </div>
  );
}

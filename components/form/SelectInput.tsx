import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

type Option = { value: string; label: string };

type Props = {
  name: string;
  options: Option[];
};

export function SelectInput({ name, options }: Props) {
  const { register } = useFormContext();
  const { t } = useTranslation();

  return (
    <select {...register(name)} className="w-full rounded-lg border px-3 py-2">
      <option value="">{t("common.select")}</option>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {t(opt.label)}
        </option>
      ))}
    </select>
  );
}

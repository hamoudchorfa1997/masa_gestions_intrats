import { useFormContext } from "react-hook-form";

type Option = {
  value: string;
  label: string;
};

type Props = {
  name: string;
  options: Option[];
};

export function CheckboxGroup({ name, options }: Props) {
  const { register } = useFormContext();

  return (
    <div className="space-y-2">
      {options.map((opt) => (
        <label key={opt.value} className="flex items-center gap-2">
          <input
            type="checkbox"
            value={opt.value}
            {...register(name)}
            className="accent-green-700"
          />
          {opt.label}
        </label>
      ))}
    </div>
  );
}

import { useFormContext } from "react-hook-form";

export function InputDate({ name }: { name: string }) {
  const { register } = useFormContext();

  return (
    <input
      type="date"
      {...register(name)}
      className="w-full rounded-lg border px-3 py-2"
    />
  );
}

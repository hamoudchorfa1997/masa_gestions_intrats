import { useFormContext } from "react-hook-form";

type Props = {
  name: string;
  placeholder?: string;
  type?: "text" | "number";
};

export function InputText({ name, placeholder, type = "text" }: Props) {
  const { register } = useFormContext();

  return (
    <input
      {...register(name)}
      type={type}
      placeholder={placeholder}
      className="w-full rounded-lg border border-gray-300 px-3 py-2
                 focus:outline-none focus:ring-2 focus:ring-green-600"
    />
  );
}

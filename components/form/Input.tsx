interface InputProps {
  label: string;
  type: string;
  placeholder?: string;
  register: any;
  error?: string;
}

export const Input = ({
  label,
  type,
  placeholder,
  register,
  error,
}: InputProps) => (
  <div className="flex flex-col gap-2 mb-5">
    <label className="text-gray-700 font-semibold text-sm">{label}</label>
    <input
      type={type}
      placeholder={placeholder}
      {...register}
      className={`p-3 border rounded-lg bg-white outline-none transition-all
        ${
          error
            ? "border-red-500"
            : "border-gray-200 focus:border-green-600 shadow-sm"
        }`}
    />
    {error && <span className="text-red-500 text-xs">{error}</span>}
  </div>
);

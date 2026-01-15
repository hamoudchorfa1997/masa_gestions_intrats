import { FormProvider as RHFProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

type Props = {
  children: React.ReactNode;
  schema: any;
  defaultValues?: Record<string, any>;
  onSubmit: (data: any) => void;
};

export function FormProvider({
  children,
  schema,
  defaultValues,
  onSubmit,
}: Props) {
  const methods = useForm({
    resolver: zodResolver(schema),
    defaultValues,
    mode: "onTouched",
  });

  return (
    <RHFProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-6">
        {children}
      </form>
    </RHFProvider>
  );
}

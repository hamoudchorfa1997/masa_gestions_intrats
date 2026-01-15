import { Card, CardContent } from "../ui/card";
import { FormField } from "./FormField";
import { FormFieldConfig, ProductFieldConfig } from "./types";

interface InputGroupProps {
  icon?: React.ReactNode;
  iconColor?: string;
  fields: FormFieldConfig[];
  register: any;
  control: any;
  errors: any;
  watch: any;
  values: any;
  setValue: any;
  hidden?: boolean;
  children?: React.ReactNode;
  numberCols?: number;
}
function isProductField(field: FormFieldConfig): field is ProductFieldConfig {
  return field.type === "product";
}
// export default function InputGroup({
//   icon,
//   iconColor,
//   fields,
//   register,
//   control,
//   errors,
//   watch,
//   values,
//   setValue,
//   hidden,
//   children, // récupérer children
// }: InputGroupProps) {
//   return (
//     <Card className="w-full max-w-3xl mx-auto shadow-sm">
//       <CardContent className="p-4 md:p-6 space-y-4">
//         <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-4">
//           {fields.map((f, id) => (
//             <FormField
//               key={id}
//               field={f}
//               register={register}
//               control={control}
//               errors={errors}
//               watch={watch}
//               values={values}
//               setValue={setValue}
//             />
//           ))}
//         </div>

//         {/* Rendu du contenu custom passé via group.render() */}
//         {children && <div className="mt-4">{children}</div>}
//       </CardContent>
//     </Card>
//   );
// }
export default function InputGroup({
  fields,
  register,
  control,
  errors,
  watch,
  values,
  setValue,
  children,
  numberCols = 1,
}: InputGroupProps) {
  const firstProductField = fields.find(isProductField);

  return (
    <Card className="w-full max-w-3xl mx-auto shadow-sm">
      <CardContent className="p-4 md:p-6 space-y-4">
        {firstProductField?.headerTitle && (
          <div
            className={`grid grid-cols-${numberCols} bg-[#f2f7f2] px-6 py-3 border-b rounded-md`}
          >
            <span className="font-bold text-[#013E01]">
              {firstProductField.headerTitle.left}
            </span>
            <span className="font-bold text-[#013E01] text-center">
              {firstProductField.headerTitle.right}
            </span>
          </div>
        )}

        <div className="space-y-2">
          {fields.map((f, id) => (
            <FormField
              key={f.name ?? id}
              field={f}
              register={register}
              control={control}
              errors={errors}
              watch={watch}
              values={values}
              setValue={setValue}
            />
          ))}
        </div>

        {children && <div className="mt-4">{children}</div>}
      </CardContent>
    </Card>
  );
}

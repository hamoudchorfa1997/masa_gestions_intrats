// import React, { useEffect, useRef, useState } from "react";
// import { FormBuilder } from "@/components/forms";
// import { withAppLayout } from "@/components/layout/withAppLayout";
// import { useCreateFournisseur } from "@/lib/api/hooks/useFournisseurs";
// import { GetServerSideProps, GetStaticPropsContext } from "next";
// import { serverSideTranslations } from "next-i18next/serverSideTranslations";
// import { useRouter } from "next/router";
// import { ChevronRight } from "lucide-react";
// import type { FormConfig } from "@/components/forms/types";
// import { useCreateProduct, useProduct, useUpdateProduct } from "@/lib/api/hooks/useProduct";
// import { useEditDefaultValues } from "@/hooks/useEditDefaultvalues";
// import { IProduct } from "@/models";

// function AddProduct() {
//   const router = useRouter();
//   const formRef = useRef<any>(null);
//   const createMutation = useUpdateProduct();
//   const [defaultValues, setDefaultValues] = useState<IProduct>();

//   const { id } = router.query;

//   const { data : product} = useProduct(id as string);

//   useEffect(() => {
//     setDefaultValues(product);
//   }, [product]);


 

//   const formConfig: FormConfig = {
//     defaultValues: defaultValues,
//     fields: [
//       {
//         name: "name",
//         type: "text",
//         label: "Nom",
//         placeholder: "Ex: ABC Supplies",
//         isRequired: true,
//       },
//       {
//         name: "unit",
//         type: "text",
//         label: "unit",
//         placeholder: "Ex: ABC Supplies",
//         isRequired: true,
//       },
      
//     ],
//     submitButtonText: "Créer",
//     onSubmit: async (data) => {
//       try {
//         await createMutation.mutateAsync(data);
//         router.push("administration/settings ");
//       } catch (error) {
//         console.error("Failed to create product", error);
//       }
//     },
//   };

//   return (
//     <div className="p-8 max-w-[1200px] mx-auto">
//       <h1 className="text-2xl font-bold mb-6">Ajouter un produit</h1>
//       <FormBuilder ref={formRef} {...formConfig} />
//     </div>
//   );
// }

// export default withAppLayout({
//   headerTitle: () => "Produit",
// })(AddProduct);

// export const  getServerSideProps:GetServerSideProps=async({ locale })=>{
//   return {
//     props: {
//       ...(await serverSideTranslations(locale ?? "fr", ["common"])),
//     },
//   };
// }
import React, { useRef } from "react";
import { FormBuilder } from "@/components/forms";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import type { FormConfig } from "@/components/forms/types";
import { useProduct, useUpdateProduct } from "@/lib/api/hooks/useProduct";
import { useEditDefaultValues } from "@/hooks/useEditDefaultvalues";
import { useTranslation } from "react-i18next";

function EditProduct() {
  const router = useRouter();
  const { id } = router.query;
  const formRef = useRef<any>(null);
  const updateMutation = useUpdateProduct();
  const {t} = useTranslation();

  const { data: product, isLoading } = useProduct(id as string);
  const isEditMode = Boolean(id);

  const defaultValues = useEditDefaultValues({
    data: product,
    isEditMode,
    mapper: (product: any) => ({
      name: product.name,
      unit: product.unit,
      capacityHa:product.capacityHa
    }),
  });

  const formConfig: FormConfig = {
    defaultValues: defaultValues,
    fields: [
      {
        name: "name",
        type: "text",
        label: t("name"),
        placeholder: "Ex: Engrais NPK",
        isRequired: true,
      },
      {
        name: "unit",
        type: "select",
        label: t("unit"),
        isRequired: true,
        options: [
          { value: "kg", label: "Kilogramme (kg)" },
          { value: "ton", label: "Tonne (ton)" },
          { value: "littre", label: "Litre (l)" },
        ],
      },
      {
        name: "capacityHa",
        type: "number",
        label: t("capacite Poduit Par Hictar"),
        isRequired: true,
      },
    ],
    submitButtonText: t("actions.edit"),
    onSubmit: async (data) => {
      try {
        await updateMutation.mutateAsync({
          id: id as string,
          data,
        });
        router.push("/administration/settings");
      } catch (error) {
        console.error("Failed to update product", error);
      }
    },
  };

  if (isLoading) {
    return (
      <div className="p-8 max-w-[1200px] mx-auto">
        <p>Chargement...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="p-8 max-w-[1200px] mx-auto">
        <p>Produit non trouvé</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-[1200px] mx-auto">
      <h1 className="text-2xl font-bold mb-6">{t("Modifier le produit")}</h1>
      <FormBuilder ref={formRef} {...formConfig} />
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("Modifier un produit"),
})(EditProduct);


export const getServerSideProps = async ({
  locale,
}: GetServerSidePropsContext) => {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
};
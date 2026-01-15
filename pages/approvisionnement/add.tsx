// import { ProductItem } from "@/components/Demande/ProductItem";
// import { FileUpload } from "@/components/forms/FileUpload";
// import { FormField } from "@/components/form/FormField";
// import { FormProvider } from "@/components/form/FormProvider";
// import { InputDate } from "@/components/form/InputDate";
// import { InputText } from "@/components/form/InputText";
// import { withAppLayout } from "@/components/layout/withAppLayout";
// import { Table } from "@/components/tables";
// import { demandeBesoinSchema } from "@/schemas/demandeBesoin.schema";
// import { Eye } from "lucide-react";
// import { GetStaticPropsContext } from "next";
// import { serverSideTranslations } from "next-i18next/serverSideTranslations";
// import { useForm } from "react-hook-form";
// import { useTranslation } from "react-i18next";
// import { ChevronRight } from "lucide-react";
// // function AddBesoin() {
// //   const { t } = useTranslation();
// //   return (
// //     <>
// //       <FormProvider
// //         schema={demandeBesoinSchema}
// //         onSubmit={(data) => console.log(data)}
// //       >
// //         <FormField name="campagne" label="form.campagne">
// //           <InputText name="campagne" />
// //         </FormField>

// //         <FormField name="dateLimite" label="form.date_limit">
// //           <InputDate name="dateLimite" />
// //         </FormField>

// //         <FormField name="justification" label="form.justification">
// //           <FileUpload name="justification" />
// //         </FormField>

// //         <button
// //           type="submit"
// //           className="bg-green-700 text-white px-6 py-2 rounded-lg"
// //         >
// //           {t("common.save")}
// //         </button>
// //       </FormProvider>
// //     </>
// //   );
// // }

// function AddBesoin() {
//   const { t } = useTranslation();

//   return (
//     <div className="p-8 max-w-[1200px] mx-auto">
//       <FormProvider
//         schema={demandeBesoinSchema}
//         onSubmit={(data) => console.log(data)}
//       >
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
//           {/* Section Gauche : Informations Générales */}
//           <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 min-h-[450px]">
//             <div className="space-y-6">
//               <FormField
//                 name="campagne"
//                 label={t("approvisionnement.campaign")}
//               >
//                 <InputText
//                   name="campagne"
//                   placeholder={t("approvisionnement.enter_campaign_name")}
//                 />
//               </FormField>{" "}
//               <FormField
//                 name="dateLimite"
//                 label={t("approvisionnement.date_limit")}
//               >
//                 <InputDate name="dateLimite" />
//               </FormField>{" "}
//               <FormField
//                 name="justification"
//                 label={t("approvisionnement.justification")}
//               >
//                 <FileUpload name="justification" />
//               </FormField>{" "}
//             </div>
//           </div>

//           {/* Section Droite : Liste des Produits */}
//           <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden min-h-[450px]">
//             <div className="grid grid-cols-2 bg-[#f2f7f2] px-6 py-3 border-b">
//               <span className="font-bold text-[#004d00]">
//                 {t("approvisionnement.product")}
//               </span>
//               <span className="font-bold text-[#004d00] text-center">
//                 {t("approvisionnement.quantity")}
//               </span>{" "}
//             </div>

//             <div className="p-4 space-y-2">
//               <ProductItem
//                 name="Urée"
//                 unit="Kg"
//                 checkboxName="ureaSelected"
//                 quantityName="ureaQuantity"
//               />
//               <ProductItem
//                 name="DAP"
//                 unit="Kg"
//                 checkboxName="dapSelected"
//                 quantityName="dapQuantity"
//               />
//               <ProductItem
//                 name="Propanil"
//                 unit="L"
//                 checkboxName="propanilSelected"
//                 quantityName="propanilQuantity"
//               />
//               <ProductItem
//                 name="2,4D"
//                 unit="L"
//                 checkboxName="twoFourDSelected"
//                 quantityName="twoFourDQuantity"
//               />
//               <ProductItem
//                 name="9,23,30"
//                 unit="Kg"
//                 checkboxName="npkSelected"
//                 quantityName="npkQuantity"
//               />
//             </div>
//           </div>
//         </div>

//         {/* Pied de page : Actions */}
//         <div className="flex justify-end gap-4 mt-12">
//           <button
//             type="button"
//             className="px-8 py-2.5 border border-gray-300 rounded-lg text-gray-600 font-medium hover:bg-gray-50"
//           >
//             {t("common.cancel")}
//           </button>
//           <button
//             type="submit"
//             className="bg-[#004d00] text-white px-8 py-2.5 rounded-lg font-medium flex items-center gap-2 hover:bg-[#003300]"
//           >
//             {t("common.save")} <ChevronRight size={18} />
//           </button>
//         </div>
//       </FormProvider>
//     </div>
//   );
// }

// export default withAppLayout({
//   headerTitle: (t) => t("navigation.add_besoins"),
// })(AddBesoin);

// export async function getStaticProps({ locale }: GetStaticPropsContext) {
//   return {
//     props: {
//       ...(await serverSideTranslations(locale ?? "fr", ["common"])),
//     },
//   };
// }

import React, { useRef } from "react";
import { FormBuilder, FormField } from "@/components/forms";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { useTranslation } from "react-i18next";
import { ChevronRight, icons, Layout } from "lucide-react";
import { demandeBesoinSchema } from "@/schemas/demandeBesoin.schema";
import { ProductItem } from "@/components/Demande/ProductItem";

function AddBesoin() {
  const { t } = useTranslation();
  const formRef = useRef<any>(null);

  const formConfig = {
    layout: "left-right",
    groups: [
      {
        icon: <div />,
        fields: [
          {
            name: "campagne",
            type: "text" as const,
            label: t("approvisionnement.campaign"),
            placeholder: t("approvisionnement.enter_campaign_name"),
            isRequired: true,
          },
          {
            name: "dateLimite",
            type: "date" as const,
            label: t("approvisionnement.date_limit"),
            isRequired: true,
          },
          {
            name: "justification",
            type: "file" as const,
            label: t("approvisionnement.justification"),
            isRequired: true,
          },
        ],
      },
      {
        icon: <div />,
        fields: [
          {
            name: "ureaSelected",
            type: "product",
            headerTitle: {
              left: t("approvisionnement.product"),
              right: t("approvisionnement.quantity"),
            },
            label: "Urée",
            product: {
              label: "Urée",
              unit: "Kg",
              quantityName: "ureaQuantity",
            },
          },
          {
            name: "dapSelected",
            type: "product",
            product: {
              label: "DAP",
              unit: "Kg",
              quantityName: "dapQuantity",
            },
          },
        ],
        // render: () => (
        //   <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden min-h-[450px]">
        //     <div className="grid grid-cols-2 bg-[#f2f7f2] px-6 py-3 border-b">
        //       <span className="font-bold text-[#004d00]">
        //         {t("approvisionnement.product")}
        //       </span>
        //       <span className="font-bold text-[#004d00] text-center">
        //         {t("approvisionnement.quantity")}
        //       </span>
        //     </div>
        //     <div className="p-4 space-y-2">
        //       <ProductItem
        //         name="Urée"
        //         unit="Kg"
        //         checkboxName="ureaSelected"
        //         quantityName="ureaQuantity"
        //       />
        //       <ProductItem
        //         name="DAP"
        //         unit="Kg"
        //         checkboxName="dapSelected"
        //         quantityName="dapQuantity"
        //       />
        //       <ProductItem
        //         name="Propanil"
        //         unit="L"
        //         checkboxName="propanilSelected"
        //         quantityName="propanilQuantity"
        //       />
        //       <ProductItem
        //         name="2,4D"
        //         unit="L"
        //         checkboxName="twoFourDSelected"
        //         quantityName="twoFourDQuantity"
        //       />
        //       <ProductItem
        //         name="9,23,30"
        //         unit="Kg"
        //         checkboxName="npkSelected"
        //         quantityName="npkQuantity"
        //       />
        //     </div>
        //   </div>
        // ),
      },
    ],
    submitButtonText: t("common.save"),
    hasResetButton: false,
    onSubmit: (data: any) => {
      console.log("AddBesoin payload:", data);
    },
  };

  return (
    <div className="p-8 max-w-[1200px] mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <FormBuilder ref={formRef} {...formConfig} />
      </div>

      {/* Custom submit buttons outside FormBuilder */}
      <div className="flex justify-end gap-4 mt-12">
        <button
          type="button"
          className="px-8 py-2.5 border border-gray-300 rounded-lg text-gray-600 font-medium hover:bg-gray-50"
        >
          {t("common.cancel")}
        </button>
        <button
          type="submit"
          form="form-builder"
          className="bg-[#004d00] text-white px-8 py-2.5 rounded-lg font-medium flex items-center gap-2 hover:bg-[#003300]"
        >
          {t("common.save")} <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.add_besoins"),
})(AddBesoin);

export async function getStaticProps({ locale }: any) {
  const { serverSideTranslations } = await import(
    "next-i18next/serverSideTranslations"
  );
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

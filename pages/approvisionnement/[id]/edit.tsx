// import { FormBuilder, FormConfig } from "@/components/forms";
// import { withAppLayout } from "@/components/layout/withAppLayout";
// import {
//   useApprovisionnement,
//   useUpdateApprovisionnement,
// } from "@/lib/api/hooks/useApprovisionnements";
// import { useBesoin, useUpdateBesoin } from "@/lib/api/hooks/useBesoins";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { format } from "date-fns";
// import { Edit } from "lucide-react";
// import { GetStaticPropsContext } from "next";
// import { serverSideTranslations } from "next-i18next/serverSideTranslations";
// import { useRouter } from "next/router";
// import React, { use, useEffect, useRef } from "react";
// import { useForm } from "react-hook-form";
// import { useTranslation } from "react-i18next";
// import * as z from "zod";

// const schema = z.object({
//   campagneId: z.string().min(1, "La campagne est requise"),
//   products: z
//     .array(
//       z.object({
//         productId: z.string().min(1, "Le produit est requis"),
//         quantity: z.number().min(1, "La quantité doit être au moins 1"),
//       })
//     )
//     .min(1, "Au moins un produit est requis"),
//   deliveryDeadlineAt: z
//     .string()
//     .min(1, "La date limite de livraison est requise"),
//   justification: z.string().min(1, "La justification est requise"),
//   status: z.enum(["DRAFT", "SENT", "APPROVED"]),
// });
// type FormData = z.infer<typeof schema>;

// function EditBesoin() {
//   const router = useRouter();
//   const { t } = useTranslation();
//   const { id } = router.query;
//   const formRef = useRef<any>(null);
//   const { data: besoin, isLoading } = useBesoin(id as string);
//   const updateMutation = useUpdateBesoin();

//   const {
//     register,
//     handleSubmit,
//     reset,
//     formState: { errors, isSubmitting },
//   } = useForm<FormData>({
//     resolver: zodResolver(schema),
//   });

//   const onSubmit = async (data: FormData) => {
//     try {
//       if (typeof id === "string") {
//         await updateMutation.mutateAsync({
//           id,
//           data: {
//             ...data,
//             deliveryDeadlineAt: new Date(data.deliveryDeadlineAt),
//           },
//         });
//         router.push("/besoins");
//       }
//     } catch (error) {
//       console.error("Failed to update besoin", error);
//     }
//   };

//   if (isLoading) {
//     return <div className="p-8 text-center">{t("loading")}</div>;
//   }

//   const formConfig: FormConfig = {
//     numberCols: 2,
//     groups: [
//       {
//         fields: [
//           {
//             name: "campagneId",
//             type: "text",
//             label: t("approvisionnement.campaign"),
//             placeholder: t("approvisionnement.enter_campaign_name"),
//             isRequired: true,
//           },
//           {
//             name: "deliveryDeadlineAt",
//             type: "date",
//             label: t("approvisionnement.date_limit"),
//             isRequired: true,
//           },
//           {
//             name: "justification",
//             type: "file",
//             label: t("approvisionnement.justification"),
//             isRequired: true,
//           },
//         ],
//       },
//       {
//         fields: [
//           {
//             name: "ureaSelected",
//             type: "product",
//             label: "Urée",
//             product: {
//               label: "Urée",
//               unit: "Kg",
//               quantityName: "ureaQuantity",
//             },
//           },
//           {
//             name: "dapSelected",
//             type: "product",
//             label: "DAP",
//             product: {
//               label: "DAP",
//               unit: "Kg",
//               quantityName: "dapQuantity",
//             },
//           },
//         ],
//       },
//     ],

//     submitButtonText: t("common.save"),
//     hasResetButton: false,

//     onSubmit: async (data) => {
//       try {
//         await updateMutation.mutateAsync({
//           ...data,
//           deliveryDeadlineAt: new Date(data.deliveryDeadlineAt),
//         });
//         router.push("/besoins");
//       } catch (error) {
//         console.error("Failed to create besoins", error);
//         // You could add a toast notification here
//       }
//     },
//   };

//   return <FormBuilder ref={formRef} {...formConfig} />;
// }

// export default withAppLayout({
//   headerTitle: (t) => t("navigation.edit_besoins"),
// })(EditBesoin);

// export async function getServerSideProps({ locale }: GetStaticPropsContext) {
//   return {
//     props: {
//       ...(await serverSideTranslations(locale ?? "fr", ["common"])),
//     },
//   };
// }

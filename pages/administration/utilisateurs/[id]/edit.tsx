import React, { useRef, useEffect } from "react";
import { FormBuilder } from "@/components/forms";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import { ChevronRight } from "lucide-react";
import type { FormConfig } from "@/components/forms/types";
import {
  useUpdateUtilisateur,
  useUtilisateur,
} from "@/lib/api/hooks/useUtilisateurs";
import { useTranslation } from "next-i18next";
import { email } from "zod";
import { useRoles } from "@/lib/api/hooks/useRoles";
import { useInstitutions } from "@/lib/api/hooks/useInstitutions";

function EditUtilisateur() {
  const router = useRouter();
  const { id } = router.query;
  const formRef = useRef<any>(null);
  const updateMutation = useUpdateUtilisateur();
  const { t: tCommon } = useTranslation("common");
  const { data: utilisateur, isLoading } = useUtilisateur(id as string);
  const { data: roles } = useRoles();
  const { data: institutions } = useInstitutions();
  const isActives = [
    { _id: "true", name: tCommon("active") },
    { _id: "false", name: tCommon("inactive") },
  ];
  const formConfig: FormConfig = {
    numberCols: 2,
    groups: [
      {
        fields: [
          {
            name: "fullName",
            type: "text",
            label: tCommon("fullName"),
            // placeholder: "Ex: ABC Supplies",
            isRequired: true,
          },
          {
            name: "userName",
            type: "text",
            label: tCommon("userName"),
            // placeholder: "Ex: 123 Rue de Commerce",
            isRequired: true,
          },
          {
            name: "phoneNumber",
            type: "text",
            label: tCommon("phoneNumber"),
            // placeholder: "Ex: Mauritanie",
            isRequired: true,
          },
          {
            name: "email",
            type: "text",
            label: tCommon("email"),
            // placeholder: "Ex: Mauritanie",
            isRequired: true,
          },
          {
            name: "password",
            type: "password",
            label: tCommon("password"),
            // placeholder: "Ex: Mauritanie",
            isRequired: true,
          },
          {
            name: "passwordConfirmation",
            type: "password",
            label: tCommon("passwordConfirmation"),
            // placeholder: "Ex: Mauritanie",
            isRequired: true,
          },
          {
            name: "isActive",
            type: "select",
            label: tCommon("isActive"),
            options: (isActives || []).map((isActive: any) => ({
              label: isActive.name,
              value: isActive._id,
            })),
            isRequired: true,
          },
          {
            name: "role",
            type: "select",
            label: tCommon("role"),
            options: (roles || []).map((role: any) => ({
              label: role.name,
              value: role._id,
            })),
            // placeholder: "Ex: Mauritanie",

            isRequired: true,
          },
          {
            name: "institution",

            type: "select",
            label: tCommon("institution"),
            options: (institutions || []).map((institution: any) => ({
              label: institution.name,
              value: institution._id,
            })),
            // placeholder: "Ex: Mauritanie",
            isRequired: true,
          },
        ],
      },
    ],
    submitButtonText: tCommon("update"),
    hasResetButton: false,
    onSubmit: async (data) => {
      try {
        const { passwordConfirmation, ...submitData } = data;
        await updateMutation.mutateAsync({
          id: id as string,
          data: submitData,
        });
        router.push("/administration/utilisateurs");
      } catch (error) {
        console.error("Failed to update utilisateur", error);
      }
    },
  };

  // Set form values when data is loaded
  useEffect(() => {
    if (utilisateur && formRef.current) {
      formRef.current.reset({
        fullName: utilisateur.fullName,
        userName: utilisateur.userName,
        phoneNumber: utilisateur.phoneNumber,
        email: utilisateur.email,
        password: utilisateur.password,
        passwordConfirmation: utilisateur.password,
        isActive: utilisateur.isActive ? "true" : "false",
        role:
          typeof utilisateur.roleId === "object" && utilisateur.roleId !== null
            ? (utilisateur.roleId as any)._id
            : utilisateur.roleId,
        institution:
          typeof utilisateur.institutionId === "object" &&
          utilisateur.institutionId !== null
            ? (utilisateur.institutionId as any)._id
            : utilisateur.institutionId,
      });
    }
  }, [utilisateur]);

  if (isLoading) {
    return (
      <div className="p-8 max-w-[1200px] mx-auto">
        <p>{tCommon("loading")}</p>
      </div>
    );
  }

  if (!utilisateur) {
    return (
      <div className="p-8 max-w-[1200px] mx-auto">
        <p>{tCommon("userNotFound")}</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-[1200px] mx-auto">
      <h1 className="text-2xl font-bold mb-6">
        {tCommon("editerUtilisateur")}
      </h1>
      <FormBuilder ref={formRef} {...formConfig} />

      <div className="flex justify-end gap-4 mt-12">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-8 py-2.5 border border-gray-300 rounded-lg text-gray-600 font-medium hover:bg-gray-50"
        >
          {tCommon("cancel")}
        </button>

        <button
          type="submit"
          form="form-builder"
          className="bg-green-600 text-white px-8 py-2.5 rounded-lg font-medium flex items-center gap-2 hover:bg-green-700"
        >
          {tCommon("update")} <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("editerUtilisateur"),
})(EditUtilisateur);

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

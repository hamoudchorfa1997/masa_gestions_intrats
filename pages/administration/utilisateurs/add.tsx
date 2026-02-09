import React, { useRef } from "react";
import { FormBuilder } from "@/components/forms";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { useCreateUtilisateur } from "@/lib/api/hooks/useUtilisateurs";
import { useRoles } from "@/lib/api/hooks/useRoles";
import { useInstitutions } from "@/lib/api/hooks/useInstitutions";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import { ChevronRight } from "lucide-react";
import type { FormConfig } from "@/components/forms/types";
import { useTranslation } from "next-i18next";
import toast from "react-hot-toast";

function AddUtilisateur() {
  const router = useRouter();
  const formRef = useRef<any>(null);
  const createMutation = useCreateUtilisateur();
  const { t } = useTranslation("common");
  const { data: roles } = useRoles();
  const { data: institutions } = useInstitutions();

  // Helper to extract array from paginated response or direct array
  const getArrayData = <T,>(data: { data: T[] } | T[] | undefined): T[] => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if ("data" in data && Array.isArray(data.data)) return data.data;
    return [];
  };
  const formConfig: FormConfig = {
    fields: [
      {
        name: "fullName",
        type: "text",
        label: t("fullName"),
        placeholder: "Ex: Jean Dupont",
        isRequired: true,
      },
      {
        name: "userName",
        type: "text",
        label: t("userName"),
        placeholder: "Ex: jdupont",
        isRequired: true,
      },
      {
        name: "phoneNumber",
        type: "text",
        label: t("phoneNumber"),
        placeholder: "Ex: +222 123 456 789",
        // isRequired: true,
      },
      {
        name: "email",
        type: "email",
        label: t("email"),
        placeholder: "Ex: jean.dupont@example.com",
        isRequired: true,
      },
      {
        name: "password",
        type: "password",
        label: t("password"),
        placeholder: "Ex: ********",
        isRequired: true,
        validation: {
          custom: (value) => {
            if (value && value.length < 6) {
              return "Le mot de passe doit contenir au moins 6 caractères";
            }
            return true;
          },
        },
      },
      {
        name: "confirmPassword",
        type: "password",
        label: t("confirmPassword") || "Confirmer le mot de passe",
        placeholder: "Ex: ********",
        isRequired: true,
        validation: {
          custom: (value) => {
            // Will be validated in onSubmit as well
            return true;
          },
        },
      },
      {
        name: "roleId",
        type: "select",
        label: t("role"),
        options: getArrayData(roles).map((role: any) => ({
          label: role.name,
          value: role._id,
        })),
        isRequired: true,
      },
      {
        name: "institutionId",
        type: "select",
        label: t("institution"),
        options: getArrayData(institutions).map((institution: any) => ({
          label: institution.name,
          value: institution._id,
        })),
        isRequired: true,
      },
    ],
    onSubmit: async (data) => {
      try {
        if (data.password !== data.confirmPassword) {
          toast.error(
            t("passwordsDoNotMatch") ||
              "Les mots de passe ne correspondent pas",
          );
          return;
        }
        const { confirmPassword, ...submissionData } = data;
        try {
          await toast.promise(createMutation.mutateAsync(submissionData), {
            loading: "Création de l'utilisateur...",
            success: "Utilisateur créé avec succès",
            error: (err: any) => {
              // Handle API error response
              if (err.response?.data?.message) {
                return err.response.data.message;
              }
              return err.message || "Erreur lors de la création";
            },
          });
          router.push("/administration/utilisateurs");
        } catch (error: any) {
          // Error is already handled by toast.promise
          console.error("Failed to create user", error);
        }
      } catch (error) {
        console.error("Failed to create user", error);
      }
    },
  };

  return (
    <div className="p-8 max-w-[700px] mx-auto">
      <h1 className="text-2xl font-bold mb-6">Ajouter un Utilisateur</h1>
      <FormBuilder ref={formRef} {...formConfig} />
    </div>
  );
}

export default withAppLayout({
  headerTitle: () => "Utilisateurs",
})(AddUtilisateur);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

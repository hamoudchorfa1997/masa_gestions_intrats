import React, { useRef } from "react";
import { FormBuilder } from "@/components/forms";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import type { FormConfig } from "@/components/forms/types";
import { useCreateRole } from "@/lib/api/hooks/useRoles";
import { useTranslation } from "next-i18next";
import { useToast } from "@/hooks/use-toast";

function AddRole() {
  const router = useRouter();
  const formRef = useRef<any>(null);
  const createMutation = useCreateRole();
  const { t: tCommon } = useTranslation("common");
  const { toast } = useToast();

  const formConfig: FormConfig = {
    groups: [
      {
        fields: [
          {
            name: "name",
            type: "text",
            label: tCommon("name"),
            placeholder: "Ex: Admin, Manager, User",
            isRequired: true,
          },
          {
            name: "titleAr",
            type: "text",
            label: tCommon("titleAr"),
            placeholder: "Ex: مسؤول",
            isRequired: false,
          },
          {
            name: "titleFr",
            type: "text",
            label: tCommon("titleFr"),
            placeholder: "Ex: Administrateur",
            isRequired: false,
          },
        ],
      },
    ],
    submitButtonText: tCommon("create"),
    hasResetButton: true,
    onSubmit: async (data) => {
      try {
        await createMutation.mutateAsync(data);
        toast({
          title: tCommon("success"),
          description: tCommon("roleCreatedSuccessfully"),
        });
        router.push("/administration/roles");
      } catch (error: any) {
        toast({
          title: tCommon("error"),
          description: error.message || tCommon("errorCreatingRole"),
          variant: "destructive",
        });
      }
    },
  };

  return (
    <div className="p-8 max-w-[700px] mx-auto">
      <h1 className="text-2xl font-bold mb-6">{tCommon("addRole")}</h1>
      <FormBuilder ref={formRef} {...formConfig} />
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("addRole"),
})(AddRole);

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

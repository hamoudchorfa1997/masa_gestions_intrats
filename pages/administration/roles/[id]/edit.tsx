import React, { useRef, useEffect } from "react";
import { FormBuilder } from "@/components/forms";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import type { FormConfig } from "@/components/forms/types";
import { useRole, useUpdateRole } from "@/lib/api/hooks/useRoles";
import { useTranslation } from "next-i18next";
import { useToast } from "@/hooks/use-toast";

function EditRole() {
  const router = useRouter();
  const { id } = router.query;
  const formRef = useRef<any>(null);
  const updateMutation = useUpdateRole();
  const { t: tCommon } = useTranslation("common");
  const { data: role, isLoading } = useRole(id as string);
  const { toast } = useToast();

  const formConfig: FormConfig = {
    groups: [
      {
        fields: [
          {
            name: "name",
            type: "text",
            label: tCommon("name"),
            isRequired: true,
          },
          {
            name: "titleAr",
            type: "text",
            label: tCommon("titleAr"),
            isRequired: false,
          },
          {
            name: "titleFr",
            type: "text",
            label: tCommon("titleFr"),
            isRequired: false,
          },
        ],
      },
    ],
    submitButtonText: tCommon("update"),
    hasResetButton: false,
    onSubmit: async (data) => {
      try {
        await updateMutation.mutateAsync({
          id: id as string,
          data,
        });
        toast({
          title: tCommon("success"),
          description: tCommon("roleUpdatedSuccessfully"),
        });
        router.push("/administration/roles");
      } catch (error: any) {
        toast({
          title: tCommon("error"),
          description: error.message || tCommon("errorUpdatingRole"),
          variant: "destructive",
        });
      }
    },
  };

  // Set form values when data is loaded
  useEffect(() => {
    if (role && formRef.current) {
      formRef.current.reset({
        name: role.name,
        titleAr: role.titleAr,
        titleFr: role.titleFr,
      });
    }
  }, [role]);

  if (isLoading) {
    return (
      <div className="p-8 max-w-[1200px] mx-auto">
        <p>{tCommon("loading")}</p>
      </div>
    );
  }

  if (!role) {
    return (
      <div className="p-8 max-w-[1200px] mx-auto">
        <p>{tCommon("roleNotFound")}</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-[700px] mx-auto">
      <h1 className="text-2xl font-bold mb-6">{tCommon("editRole")}</h1>
      <FormBuilder ref={formRef} {...formConfig} />
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("editRole"),
})(EditRole);

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

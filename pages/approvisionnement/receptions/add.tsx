import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "next-i18next";
import { ArrowRight, FileSpreadsheet } from "lucide-react";
import { FormBuilder, FormConfig } from "@/components/forms";
import toast from "react-hot-toast";
import { useRouter } from "next/router";
import { useCreateReception } from "@/lib/api/hooks/useReception";
import { useEntrepots } from "@/lib/api/hooks/useEntrepots";

function AddReceptions() {
  const { t } = useTranslation("common");
  const router = useRouter();
  const createReception = useCreateReception();

  // entrepos (entrepotId, entrepotName)
  const { data: entrepots } = useEntrepots();

  const formConfig: FormConfig = {
    numberCols: 2,
    fields: [
      {
        label: "",
        name: "letterOfCreditId",
        type: "hidden",
      },
      {
        label: t("common.reception.entrepot"),
        name: "entrepotId",
        type: "select",
        options: ((entrepots?.data as any) ?? []).map((e: any) => ({
          label: e.name,
          value: e._id,
        })),
        isRequired: true,
      },
      {
        label: t("common.reception.receivedAt"),
        name: "receivedAt",
        type: "date",
        isRequired: true,
      },
      {
        name: "products",
        type: "product",
      },
    ],
    defaultValues: {
      letterOfCreditId: router.query.letterOfCreditId || "",
    },
    onSubmit: async (data: any) => {
      const receivedProducts =
        data.products
          ?.filter((p: any) => p.selected)
          .map((p: any) => ({
            productId: p.productId,
            quantity: p.quantity,
            qualityStatus: p.qualityStatus ?? "good",
          })) || [];
      console.log("Submitting reception with data:", data, receivedProducts);
      try {
        const payload = {
          letterOfCreditId: data.letterOfCreditId,
          entrepotId: data.entrepotId,
          receivedAt: data.receivedAt,
          receivedProducts,
          hasDamages: false,
          documents: [],
        };

        toast.promise(createReception.mutateAsync(payload), {
          loading: t("actions.loading_creation"),
          success: t("actions.record_created"),
          error: t("actions.creation_error"),
        });

        await router.push("/approvisionnement/receptions");
      } catch (error) {
        console.error("Erreur détaillée:", error);
        alert("Erreur: " + (error as Error).message);
      }
    },
    submitButtonText: "Enregistrer",
    hasResetButton: true,
    resetButtonText: "Annuler",
  };

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-xl font-semibold mb-6">
          {t("common.reception.add")}
        </h1>

        <div className="bg-white rounded-lg shadow-sm">
          <FormBuilder {...formConfig} />
        </div>
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.receptions"),
})(AddReceptions);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

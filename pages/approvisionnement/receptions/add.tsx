import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "next-i18next";
import { ArrowRight, FileSpreadsheet } from "lucide-react";
import { FormBuilder, FormConfig } from "@/components/forms";
import toast from "react-hot-toast";
import { useRouter } from "next/router";
import { useCreateReception } from "@/lib/api/hooks/useReception";

function AddReceptions() {
  const { t } = useTranslation("common");
  const router = useRouter();
  const createReception = useCreateReception();

 
  const formConfig: FormConfig = {
    numberCols: 2,
    fields: [
      
        {
          label: "Date de réception",  
          name: "Date de réception",
          type: "date",
          
          isRequired: true,
        },
        {
            name: "products",
            type: "product",

          },
        
      ],
      
    onSubmit: async (data: any) => {

      const filtredProducts =
        data.products
          ?.filter((p: any) => p.selected)
          .map((p: any) => ({
            productId: p.productId,
            quantity: p.quantity,
            
          })) || [];

      try {
        const payload = {
          nni: data.nni,
          phoneNumber: data.phoneNumber,
          dateAdded: data.dateAdded,
          products: filtredProducts,
          campaignId: data.campaignId,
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
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-xl font-semibold mb-6">Ajouter un reception</h1>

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

import { withAppLayout } from "@/components/layout/withAppLayout";
import {
  useApprovisionnement,
  useUpdateApprovisionnement,
} from "@/lib/api/hooks/useApprovisionnements";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

const schema = z.object({
  numero: z.string().min(1, "Le numéro est requis"),
  campagneAgricole: z.string().min(1, "La campagne agricole est requise"),
  dateLivraison: z.string().min(1, "La date de livraison est requise"),
  status: z.enum(["Livré", "En cours", "Annulé"]),
});

type FormData = z.infer<typeof schema>;

function EditApprovisionnement() {
  const router = useRouter();
  const { id } = router.query;
  const { data: approvisionnement, isLoading } = useApprovisionnement(
    id as string
  );
  const updateMutation = useUpdateApprovisionnement();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (approvisionnement) {
      reset({
        numero: approvisionnement.numero,
        campagneAgricole: approvisionnement.campagneAgricole,
        dateLivraison: format(
          new Date(approvisionnement.dateLivraison),
          "yyyy-MM-dd"
        ),
        status: approvisionnement.status as any,
      });
    }
  }, [approvisionnement, reset]);

  const onSubmit = async (data: FormData) => {
    try {
      if (typeof id === "string") {
        await updateMutation.mutateAsync({
          id,
          data: {
            ...data,
            dateLivraison: new Date(data.dateLivraison),
          },
        });
        router.push("/approvisionnement");
      }
    } catch (error) {
      console.error("Failed to update approvisionnement", error);
    }
  };

  if (isLoading) {
    return <div className="p-8 text-center">Chargement...</div>;
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <h1 className="text-2xl font-bold mb-6">Modifier l'approvisionnement</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Numéro
          </label>
          <input
            {...register("numero")}
            type="text"
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          />
          {errors.numero && (
            <p className="text-red-500 text-sm mt-1">{errors.numero.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Campagne Agricole
          </label>
          <input
            {...register("campagneAgricole")}
            type="text"
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          />
          {errors.campagneAgricole && (
            <p className="text-red-500 text-sm mt-1">
              {errors.campagneAgricole.message}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date de Livraison
          </label>
          <input
            {...register("dateLivraison")}
            type="date"
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          />
          {errors.dateLivraison && (
            <p className="text-red-500 text-sm mt-1">
              {errors.dateLivraison.message}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Statut
          </label>
          <select
            {...register("status")}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500">
            <option value="En cours">En cours</option>
            <option value="Livré">Livré</option>
            <option value="Annulé">Annulé</option>
          </select>
          {errors.status && (
            <p className="text-red-500 text-sm mt-1">{errors.status.message}</p>
          )}
        </div>

        <div className="flex justify-end gap-4 pt-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">
            Annuler
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50">
            {isSubmitting ? "Enregistrement..." : "Enregistrer"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.approvisionnement"),
})(EditApprovisionnement);

export async function getServerSideProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

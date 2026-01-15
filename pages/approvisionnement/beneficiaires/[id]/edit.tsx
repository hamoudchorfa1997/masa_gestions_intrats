import { withAppLayout } from "@/components/layout/withAppLayout";
import { useBeneficiaire, useUpdateBeneficiaire } from "@/lib/api/hooks/useBeneficiaires";
import { zodResolver } from "@hookform/resolvers/zod";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

const schema = z.object({
  nni: z.string().length(10, "Le NNI doit contenir exactement 10 chiffres"),
  nameFr: z.string().min(1, "Le nom en français est requis"),
  nameAr: z.string().min(1, "Le nom en arabe est requis"),
  fatherNameFr: z.string().min(1, "Le nom du père en français est requis"),
  fatherNameAr: z.string().min(1, "Le nom du père en arabe est requis"),
  gender: z.string().min(1, "Le genre est requis"),
  dateOfBirth: z.string().min(1, "La date de naissance est requise"),
  placeOfBirthFr: z.string().min(1, "Le lieu de naissance en français est requis"),
  placeOfBirthAr: z.string().min(1, "Le lieu de naissance en arabe est requis"),
  phoneNumber: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

function EditBeneficiaire() {
  const router = useRouter();
  const { id } = router.query;
  const updateMutation = useUpdateBeneficiaire();

  const { data: beneficiaire, isLoading } = useBeneficiaire(id as string);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  // Reset form with fetched data
  useEffect(() => {
    if (beneficiaire) {
      reset({
        nni: beneficiaire.nni,
        nameFr: beneficiaire.nameFr,
        nameAr: beneficiaire.nameAr,
        fatherNameFr: beneficiaire.fatherNameFr,
        fatherNameAr: beneficiaire.fatherNameAr,
        gender: beneficiaire.gender,
        dateOfBirth: beneficiaire.dateOfBirth 
          ? new Date(beneficiaire.dateOfBirth).toISOString().split('T')[0]
          : "",
        placeOfBirthFr: beneficiaire.placeOfBirthFr,
        placeOfBirthAr: beneficiaire.placeOfBirthAr,
        phoneNumber: beneficiaire.phoneNumber || "",
      });
    }
  }, [beneficiaire, reset]);

  const onSubmit = async (data: FormData) => {
    try {
      await updateMutation.mutateAsync({
        id: id as string,
        data: {
          ...data,
          dateOfBirth: new Date(data.dateOfBirth),
        },
      });
      router.push("/approvisionnement/beneficiaires");
    } catch (error) {
      console.error("Failed to update beneficiaire", error);
      // You could add a toast notification here
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p>Chargement...</p>
      </div>
    );
  }

  if (!beneficiaire) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p>Bénéficiaire non trouvé</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <h1 className="text-2xl font-bold mb-6">Modifier le bénéficiaire</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-4xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* NNI */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              NNI <span className="text-red-500">*</span>
            </label>
            <input
              {...register("nni")}
              type="text"
              maxLength={10}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
              placeholder="1234567890"
            />
            {errors.nni && (
              <p className="text-red-500 text-sm mt-1">{errors.nni.message}</p>
            )}
          </div>

          {/* Genre */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Genre <span className="text-red-500">*</span>
            </label>
            <select
              {...register("gender")}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500">
              <option value="">Sélectionner</option>
              <option value="M">Masculin</option>
              <option value="F">Féminin</option>
            </select>
            {errors.gender && (
              <p className="text-red-500 text-sm mt-1">{errors.gender.message}</p>
            )}
          </div>

          {/* Nom Fr */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nom (Français) <span className="text-red-500">*</span>
            </label>
            <input
              {...register("nameFr")}
              type="text"
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
              placeholder="Ex: Mohamed Ali"
            />
            {errors.nameFr && (
              <p className="text-red-500 text-sm mt-1">{errors.nameFr.message}</p>
            )}
          </div>

          {/* Nom Ar */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nom (Arabe) <span className="text-red-500">*</span>
            </label>
            <input
              {...register("nameAr")}
              type="text"
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
              placeholder="محمد علي"
              dir="rtl"
            />
            {errors.nameAr && (
              <p className="text-red-500 text-sm mt-1">{errors.nameAr.message}</p>
            )}
          </div>

          {/* Nom du père Fr */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nom du père (Français) <span className="text-red-500">*</span>
            </label>
            <input
              {...register("fatherNameFr")}
              type="text"
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
              placeholder="Ex: Ahmed"
            />
            {errors.fatherNameFr && (
              <p className="text-red-500 text-sm mt-1">
                {errors.fatherNameFr.message}
              </p>
            )}
          </div>

          {/* Nom du père Ar */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nom du père (Arabe) <span className="text-red-500">*</span>
            </label>
            <input
              {...register("fatherNameAr")}
              type="text"
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
              placeholder="أحمد"
              dir="rtl"
            />
            {errors.fatherNameAr && (
              <p className="text-red-500 text-sm mt-1">
                {errors.fatherNameAr.message}
              </p>
            )}
          </div>

          {/* Date de naissance */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date de naissance <span className="text-red-500">*</span>
            </label>
            <input
              {...register("dateOfBirth")}
              type="date"
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
            />
            {errors.dateOfBirth && (
              <p className="text-red-500 text-sm mt-1">
                {errors.dateOfBirth.message}
              </p>
            )}
          </div>

          {/* Téléphone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Numéro de téléphone
            </label>
            <input
              {...register("phoneNumber")}
              type="tel"
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
              placeholder="Ex: 22123456"
            />
            {errors.phoneNumber && (
              <p className="text-red-500 text-sm mt-1">
                {errors.phoneNumber.message}
              </p>
            )}
          </div>

          {/* Lieu de naissance Fr */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Lieu de naissance (Français) <span className="text-red-500">*</span>
            </label>
            <input
              {...register("placeOfBirthFr")}
              type="text"
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
              placeholder="Ex: Nouakchott"
            />
            {errors.placeOfBirthFr && (
              <p className="text-red-500 text-sm mt-1">
                {errors.placeOfBirthFr.message}
              </p>
            )}
          </div>

          {/* Lieu de naissance Ar */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Lieu de naissance (Arabe) <span className="text-red-500">*</span>
            </label>
            <input
              {...register("placeOfBirthAr")}
              type="text"
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
              placeholder="نواكشوط"
              dir="rtl"
            />
            {errors.placeOfBirthAr && (
              <p className="text-red-500 text-sm mt-1">
                {errors.placeOfBirthAr.message}
              </p>
            )}
          </div>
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
            className="px-4 py-2 text-white bg-green-600 rounded-md hover:bg-green-700 disabled:opacity-50">
            {isSubmitting ? "Mise à jour..." : "Mettre à jour"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default withAppLayout({
  headerTitle: () => "Modifier Bénéficiaire",
})(EditBeneficiaire);

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

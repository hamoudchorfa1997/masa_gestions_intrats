import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

export function FileUpload({ name }: { name: string }) {
  const { register, watch } = useFormContext();
  const { t } = useTranslation();
  // Surveiller le fichier sélectionné pour mettre à jour le texte dynamiquement
  const fileList = watch(name);
  const fileName = fileList?.[0]?.name || "No file chosen";

  return (
    <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-white h-11">
      {/* Bouton de sélection (Input masqué lié au label) */}
      <label
        htmlFor={name}
        className="bg-gray-50 px-4 h-full flex items-center text-gray-600 text-sm font-medium border-r border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors"
      >
        {t("common.choose_file")}
      </label>

      <input
        id={name}
        type="file"
        {...register(name)}
        className="hidden" // On cache l'input réel
      />

      {/* Affichage du nom du fichier */}
      <div className="flex-grow px-4 text-gray-400 text-sm truncate bg-white">
        {fileName}
      </div>

      {/* Bouton Upload (Action décorative ou fonctionnelle) */}
      <button
        type="button"
        className="bg-gray-50 px-4 h-full flex items-center text-gray-600 text-sm font-medium border-l border-gray-200 hover:bg-gray-100 transition-colors"
      >
        {t("common.upload")}
      </button>
    </div>
  );
}

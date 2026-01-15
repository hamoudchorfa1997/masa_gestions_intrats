// import { useFormContext } from "react-hook-form";
// import { useTranslation } from "react-i18next";

// export function FileUpload({ name }: { name: string }) {
//   const { register, watch } = useFormContext();
//   const { t } = useTranslation();
//   // Surveiller le fichier sélectionné pour mettre à jour le texte dynamiquement
//   const fileList = watch(name);
//   const fileName = fileList?.[0]?.name || "No file chosen";

//   return (
//     <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-white h-11">
//       {/* Bouton de sélection (Input masqué lié au label) */}
//       <label
//         htmlFor={name}
//         className="bg-gray-50 px-4 h-full flex items-center text-gray-600 text-sm font-medium border-r border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors"
//       >
//         {t("common.choose_file")}
//       </label>

//       <input
//         id={name}
//         type="file"
//         {...register(name)}
//         className="hidden" // On cache l'input réel
//       />

//       {/* Affichage du nom du fichier */}
//       <div className="flex-grow px-4 text-gray-400 text-sm truncate bg-white">
//         {fileName}
//       </div>

//       {/* Bouton Upload (Action décorative ou fonctionnelle) */}
//       <button
//         type="button"
//         className="bg-gray-50 px-4 h-full flex items-center text-gray-600 text-sm font-medium border-l border-gray-200 hover:bg-gray-100 transition-colors"
//       >
//         {t("common.upload")}
//       </button>
//     </div>
//   );
// }

type FileUploadProps = {
  /** obligatoire */
  name: string;

  /** UI / meta */
  label?: string;
  className?: string;

  /** HTML input */
  accept?: string;
  multiple?: boolean;
  required?: boolean;
  disabled?: boolean;

  /** RHF / validation (acceptées mais non utilisées ici) */
  control?: any;
  error?: any;

  /** règles métier (future-proof) */
  maxFiles?: number;
  maxSizeMB?: number;
  resourceType?: string;
  subFolder?: string;
};

import { useFormContext, Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

export function FileUpload({
  name,
  label,
  accept,
  multiple = false,
  required,
  disabled = false,
  className = "",

  // props acceptées mais non utilisées pour l'instant
  control,
  error,
  maxFiles,
  maxSizeMB,
  resourceType,
  subFolder,
}: FileUploadProps) {
  const { t } = useTranslation();
  
  // Try to use FormContext first, fallback to control prop
  let formContext;
  try {
    formContext = useFormContext();
  } catch {
    formContext = null;
  }

  const { register, watch } = formContext || {};

  // If we have control prop, use Controller, otherwise use register
  if (control) {
    return (
      <Controller
        name={name}
        control={control}
        render={({ field: { onChange, value } }) => {
          const fileName =
            value && value.length > 0
              ? multiple
                ? `${value.length} ${t("common.files_selected")}`
                : value[0]?.name || value.name
              : t("common.no_file");

          return (
            <div className={`flex flex-col gap-1 ${className}`}>
              {/* Label */}
              {label && (
                <label className="text-sm font-medium text-gray-700">
                  {t(label)}
                  {required && <span className="text-red-500 ml-1">*</span>}
                </label>
              )}

              <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-white h-11">
                {/* Choose file */}
                <label
                  htmlFor={name}
                  className={`bg-gray-50 px-4 h-full flex items-center text-gray-600 text-sm font-medium border-r border-gray-200 cursor-pointer
                  ${disabled ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-100"}`}
                >
                  {t("common.choose_file")}
                </label>

                <input
                  id={name}
                  type="file"
                  accept={accept}
                  multiple={multiple}
                  disabled={disabled}
                  onChange={(e) => onChange(e.target.files)}
                  className="hidden"
                />

                {/* File name */}
                <div className="flex-grow px-4 text-gray-400 text-sm truncate">
                  {fileName}
                </div>

                {/* Upload button (decorative) */}
                <button
                  type="button"
                  disabled={disabled}
                  className={`bg-gray-50 px-4 h-full flex items-center text-gray-600 text-sm font-medium border-l border-gray-200
                  ${disabled ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-100"}`}
                >
                  {t("common.upload")}
                </button>
              </div>

              {/* Error message */}
              {error && (
                <p className="text-sm text-red-600">{t(error.message || error)}</p>
              )}
            </div>
          );
        }}
      />
    );
  }

  // Fallback to register if available
  if (!register || !watch) {
    return (
      <div className={`flex flex-col gap-1 ${className}`}>
        {label && (
          <label className="text-sm font-medium text-gray-700">
            {t(label)}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
        <div className="text-red-500 text-sm">Form context not available</div>
      </div>
    );
  }

  const files: FileList | undefined = watch(name);

  const fileName =
    files && files.length > 0
      ? multiple
        ? `${files.length} ${t("common.files_selected")}`
        : files[0].name
      : t("common.no_file");

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {/* Label */}
      {label && (
        <label className="text-sm font-medium text-gray-700">
          {t(label)}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-white h-11">
        {/* Choose file */}
        <label
          htmlFor={name}
          className={`bg-gray-50 px-4 h-full flex items-center text-gray-600 text-sm font-medium border-r border-gray-200 cursor-pointer
          ${disabled ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-100"}`}
        >
          {t("common.choose_file")}
        </label>

        <input
          id={name}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          {...register(name)}
          className="hidden"
        />

        {/* File name */}
        <div className="flex-grow px-4 text-gray-400 text-sm truncate">
          {fileName}
        </div>

        {/* Upload button (decorative) */}
        <button
          type="button"
          disabled={disabled}
          className={`bg-gray-50 px-4 h-full flex items-center text-gray-600 text-sm font-medium border-l border-gray-200
          ${disabled ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-100"}`}
        >
          {t("common.upload")}
        </button>
      </div>

      {/* Error message */}
      {error && (
        <p className="text-sm text-red-600">{t(error.message || error)}</p>
      )}
    </div>
  );
}

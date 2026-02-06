import Image from "next/image";

export const StatCard = ({ title, value, unit, colorClass, iconSrc }: any) => (
  <div className="relative bg-white rounded-lg shadow-sm border border-gray-100 flex flex-col items-center pt-12 pb-6 px-4 min-w-[200px] flex-1 overflow-hidden">
    {/* Bande de couleur en haut */}
    <div className={`absolute top-0 left-0 right-0 h-16 ${colorClass}`} />

    {/* Conteneur de l'icône et du Halo - Ajusté de top-6 à top-4 pour monter le cercle */}
    <div className="absolute top-4 flex justify-center items-center w-32 h-32">
      {/* Effet Halo Pointillé en Cercle Autour */}
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage: `radial-gradient(rgba(255,255,255,0.8) 1.5px, transparent 1.5px)`,
          backgroundSize: "8px 8px",
          WebkitMaskImage:
            "radial-gradient(circle, transparent 35%, black 38%, black 50%, transparent 75%)",
          maskImage:
            "radial-gradient(circle, transparent 35%, black 38%, black 50%, transparent 75%)",
        }}
      />

      {/* Cercle blanc central et Icône */}
      <div className="relative bg-white p-3 rounded-full shadow-lg border border-gray-50 z-10 w-16 h-16 flex items-center justify-center">
        <Image
          src={iconSrc}
          alt={title}
          width={32}
          height={32}
          className="opacity-90 object-contain"
        />
      </div>
    </div>

    {/* Contenu texte - mt augmenté pour compenser la montée de l'icône */}
    <div className="mt-16 text-center relative z-20">
      <p className="text-gray-500 text-sm font-medium mb-1">{title}</p>
      <h2
        className={`text-3xl font-bold ${colorClass.replace("bg-", "text-").split(" ")[0]}`}
      >
        {value.toLocaleString()}
      </h2>
      <p className="text-gray-400 text-xs">({unit})</p>
    </div>
  </div>
);

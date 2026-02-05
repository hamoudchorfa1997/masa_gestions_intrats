import { withAppLayout } from "@/components/layout/withAppLayout";
import { Search, Filter } from "lucide-react";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "react-i18next";
import { useRecouvrementStatistics } from "@/lib/api/hooks/useRecouvrements";
import { useCampagnes } from "@/lib/api/hooks/useCampagnes";
import { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import { useDebounce } from "use-debounce";
import { StatisticsGrid } from "@/components/stats/StatisticsGrid";

// const StatCard = ({ title, value, unit, colorClass, iconSrc }: any) => (
//   <div className="relative bg-white rounded-lg shadow-sm border border-gray-100 flex flex-col items-center pt-12 pb-6 px-4 min-w-[200px] flex-1 overflow-hidden">
//     {/* Bande de couleur en haut */}
//     <div className={`absolute top-0 left-0 right-0 h-16 ${colorClass}`} />

//     {/* Conteneur de l'icône et du Halo - Ajusté de top-6 à top-4 pour monter le cercle */}
//     <div className="absolute top-4 flex justify-center items-center w-32 h-32">
//       {/* Effet Halo Pointillé en Cercle Autour */}
//       <div
//         className="absolute inset-0 opacity-60"
//         style={{
//           backgroundImage: `radial-gradient(rgba(255,255,255,0.8) 1.5px, transparent 1.5px)`,
//           backgroundSize: "8px 8px",
//           WebkitMaskImage:
//             "radial-gradient(circle, transparent 35%, black 38%, black 50%, transparent 75%)",
//           maskImage:
//             "radial-gradient(circle, transparent 35%, black 38%, black 50%, transparent 75%)",
//         }}
//       />

//       {/* Cercle blanc central et Icône */}
//       <div className="relative bg-white p-3 rounded-full shadow-lg border border-gray-50 z-10 w-16 h-16 flex items-center justify-center">
//         <Image
//           src={iconSrc}
//           alt={title}
//           width={32}
//           height={32}
//           className="opacity-90 object-contain"
//         />
//       </div>
//     </div>

//     {/* Contenu texte - mt augmenté pour compenser la montée de l'icône */}
//     <div className="mt-16 text-center relative z-20">
//       <p className="text-gray-500 text-sm font-medium mb-1">{title}</p>
//       <h2
//         className={`text-3xl font-bold ${colorClass.replace("bg-", "text-").split(" ")[0]}`}
//       >
//         {value.toLocaleString()}
//       </h2>
//       <p className="text-gray-400 text-xs">({unit})</p>
//     </div>
//   </div>
// );
function RecouvrementPage() {
  const { t } = useTranslation();
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch] = useDebounce(searchTerm, 500);

  // Reset selection when search changes
  useEffect(() => {
    setSelectedCampaignId("");
  }, [debouncedSearch]);

  // Fetch campaigns with search filter
  const { data: campaignsData, isLoading: campaignsLoading } = useCampagnes({
    page: 1,
    limit: 100,
    search: debouncedSearch,
  });

  // Check if search returned any campaigns
  const hasCampaigns = campaignsData?.data && campaignsData.data.length > 0;
  const searchHasResults = !debouncedSearch || hasCampaigns;

  // Get the active/open campaign by default (only when no search term and no selection)
  const defaultCampaign = useMemo(() => {
    if (!debouncedSearch && !selectedCampaignId) {
      return campaignsData?.data?.find((c) => c.status === "OPEN");
    }
    return null;
  }, [campaignsData, debouncedSearch, selectedCampaignId]);

  // Set default campaign when loaded
  useEffect(() => {
    if (defaultCampaign && !selectedCampaignId && !debouncedSearch) {
      setSelectedCampaignId(defaultCampaign._id.toString());
    }
  }, [defaultCampaign, selectedCampaignId, debouncedSearch]);

  // Auto-select campaign when search returns exactly one result
  useEffect(() => {
    if (
      debouncedSearch &&
      campaignsData?.data &&
      campaignsData.data.length === 1
    ) {
      setSelectedCampaignId(campaignsData.data[0]._id.toString());
    }
  }, [debouncedSearch, campaignsData]);

  // Fetch statistics for selected campaign
  const { data: statisticsData, isLoading: statisticsLoading } =
    useRecouvrementStatistics(selectedCampaignId);

  // Get selected campaign name - fetch from API if not in current list
  const selectedCampaignName = useMemo(() => {
    if (!selectedCampaignId) return t("recouvrement.statistics.all_campaigns");
    const campaign = campaignsData?.data?.find(
      (c) => c._id.toString() === selectedCampaignId,
    );
    return campaign?.name || t("recouvrement.statistics.all_campaigns");
  }, [campaignsData, selectedCampaignId, t]);

  // Check if selected campaign has no statistics
  const hasNoStatistics = useMemo(() => {
    if (!statisticsData || statisticsLoading) return false;
    return (
      statisticsData.amountSold === 0 &&
      statisticsData.amountBankDeposit === 0 &&
      statisticsData.amountCDD === 0 &&
      statisticsData.amountMA === 0
    );
  }, [statisticsData, statisticsLoading]);

  const stats = [
    {
      title: t("recouvrement.statistics.amount_sold"),
      value: statisticsData?.amountSold ?? 0,
      unit: "MRU",
      iconSrc: "/icons/money.svg",
      colorClass: "bg-emerald-800 text-emerald-800",
    },
    {
      title: t("recouvrement.statistics.bank_deposit"),
      value: statisticsData?.amountBankDeposit ?? 0,
      unit: "MRU",
      iconSrc: "/icons/versement.svg",
      colorClass: "bg-teal-700 text-teal-700",
    },
    {
      title: t("recouvrement.statistics.cdd_funding"),
      value: statisticsData?.amountCDD ?? 0,
      unit: statisticsData?.cddCurrency ?? "MRU",
      iconSrc: "/icons/finance.svg",
      colorClass: "bg-amber-500 text-amber-500",
    },
    {
      title: t("recouvrement.statistics.ma_payment"),
      value: statisticsData?.amountMA ?? 0,
      unit: "MRU",
      iconSrc: "/icons/stats.svg",
      colorClass: "bg-orange-800 text-orange-800",
    },
  ];

  return (
    <div className="container mx-auto p-6 space-y-8">
      {/* Search and Filter Bar */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative">
          <select
            value={selectedCampaignId}
            onChange={(e) => setSelectedCampaignId(e.target.value)}
            className="appearance-none flex items-center gap-2 px-3 py-2 pr-8 bg-white border border-gray-200 rounded-md shadow-sm cursor-pointer hover:bg-gray-50 text-sm text-gray-700"
            disabled={campaignsLoading}
          >
            <option value="">
              {t("recouvrement.statistics.all_campaigns")}
            </option>
            {campaignsData?.data?.map((campaign) => (
              <option
                key={campaign._id.toString()}
                value={campaign._id.toString()}
              >
                {campaign.name}
              </option>
            ))}
          </select>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
            <Filter className="w-4 h-4 text-gray-500" />
          </div>
        </div>

        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder={t("recouvrement.statistics.search_campaign")}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-green-500 text-sm"
          />
        </div>
      </div>

      {/* Grid of Cards */}
      {statisticsLoading || campaignsLoading ? (
        <div className="flex justify-center items-center h-48">
          <div className="text-gray-500">
            {t("recouvrement.statistics.loading")}
          </div>
        </div>
      ) : !searchHasResults ? (
        <div className="flex justify-center items-center h-48">
          <div className="text-gray-500">
            {t("recouvrement.statistics.no_campaign_found")}
          </div>
        </div>
      ) : (
        <>
          {/* No Statistics Warning */}
          {hasNoStatistics && selectedCampaignId && (
            <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-yellow-800 text-sm text-center">
                {t("recouvrement.statistics.no_statistics_for_campaign")}
              </p>
            </div>
          )}

          {/* Statistics Cards */}

          <StatisticsGrid stats={stats} />
        </>
      )}
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.recouvrements") || "Recouvrement",
})(RecouvrementPage);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

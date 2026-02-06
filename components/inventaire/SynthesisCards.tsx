import React from "react";
import { useTranslation } from "react-i18next";
import { Package, TrendingUp, TrendingDown, CheckCircle } from "lucide-react";

interface SynthesisCardsProps {
  data: {
    totalProducts: number;
    totalDiscrepancies: number;
    totalExcess: number;
    totalShortage: number;
    totalOK: number;
    inventoriesByStatus: {
      OK: number;
      EXCESS: number;
      SHORTAGE: number;
    };
  };
}

const SynthesisCards: React.FC<SynthesisCardsProps> = ({ data }) => {
  const { t } = useTranslation();

  const cards = [
    {
      title: t("inventory.total_products"),
      value: data.totalProducts,
      icon: Package,
      color: "bg-blue-100 text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: t("inventory.status_ok"),
      value: data.inventoriesByStatus.OK,
      icon: CheckCircle,
      color: "bg-green-100 text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: t("inventory.total_excess"),
      value: data.totalExcess.toFixed(2),
      count: data.inventoriesByStatus.EXCESS,
      icon: TrendingUp,
      color: "bg-blue-100 text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: t("inventory.total_shortage"),
      value: data.totalShortage.toFixed(2),
      count: data.inventoriesByStatus.SHORTAGE,
      icon: TrendingDown,
      color: "bg-red-100 text-red-600",
      bgColor: "bg-red-50",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div
            key={index}
            className={`${card.bgColor} p-6 rounded-lg shadow border`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 mb-2">
                  {card.title}
                </p>
                <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                {card.count !== undefined && (
                  <p className="text-xs text-gray-500 mt-1">
                    ({card.count} {t("items")})
                  </p>
                )}
              </div>
              <div className={`${card.color} p-3 rounded-lg`}>
                <Icon size={24} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default SynthesisCards;

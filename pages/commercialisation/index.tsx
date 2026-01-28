import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import React from "react";
import { useTranslation } from "react-i18next";
import { useRouter } from "next/router";
import { List, History } from "lucide-react";

function Commercialisation() {
  const { t } = useTranslation();
  const router = useRouter();

  const cards = [
    {
      title: t("navigation.beneficiaries_list"),
      description: t("commercialisation.current_campaign_desc"),
      icon: List,
      href: "/commercialisation/liste",
      color: "blue",
    },
    {
      title: t("navigation.history"),
      description: t("commercialisation.history_desc"),
      icon: History,
      href: "/commercialisation/historique",
      color: "purple",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cards.map((card, index) => {
          const Icon = card.icon;
          const colorClasses = {
            blue: "bg-blue-50 border-blue-200 hover:bg-blue-100",
            purple: "bg-purple-50 border-purple-200 hover:bg-purple-100",
          }[card.color];

          const iconColorClasses = {
            blue: "bg-blue-100 text-blue-600",
            purple: "bg-purple-100 text-purple-600",
          }[card.color];

          return (
            <button
              key={index}
              onClick={() => router.push(card.href)}
              className={`${colorClasses} border-2 rounded-lg p-6 text-left transition-all hover:shadow-md cursor-pointer`}
            >
              <div className="flex items-start gap-4">
                <div className={`${iconColorClasses} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {card.title}
                  </h3>
                  <p className="text-gray-600 text-sm">
                    {card.description}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.commercialisation"),
})(Commercialisation);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

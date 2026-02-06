import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import React from "react";
import { useTranslation } from "react-i18next";

function Inventaire() {
  const { t } = useTranslation();

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-gradient-to-r from-[#1A4D45] to-[#2d7a6e] text-white p-8 rounded-lg shadow-lg mb-8">
        <h1 className="text-3xl font-bold mb-4">{t("navigation.inventaire")}</h1>
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.inventaire"),
})(Inventaire);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

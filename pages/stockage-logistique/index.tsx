import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import React from "react";

function StockageAndLogistique() {
  return <div>Stockage & logistique page</div>;
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.stockage-logistique"),
})(StockageAndLogistique);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

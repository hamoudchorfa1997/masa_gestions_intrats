import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import React from "react";

function Inventaire() {
  return <div>Inventaire page</div>;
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

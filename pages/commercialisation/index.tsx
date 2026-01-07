import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import React from "react";

function Commercialisation() {
  return <div>Commercialisation page</div>;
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

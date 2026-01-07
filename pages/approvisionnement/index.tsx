import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import React from "react";

function Approvisionnement() {
  return <div>Approvisionnement page</div>;
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.approvisionnement"),
})(Approvisionnement);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { withAppLayout } from "@/components/layout/withAppLayout";
import EcartsTable from "@/components/ecarts/EcartsTable";

function EcartsPage() {
  return <EcartsTable />;
}

export const getStaticProps = async (context: GetStaticPropsContext) => {
  const { locale } = context;

  return {
    props: {
      ...(await serverSideTranslations(locale ?? "en", ["common", "ecarts"])),
    },
    revalidate: 60,
  };
};

export default withAppLayout({
  headerTitle: (t) => t("navigation.ecarts"),
})(EcartsPage);

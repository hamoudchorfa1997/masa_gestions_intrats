import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { HistoriqueRecouvrement } from "@/components/recouvrement/HistoriqueRecouvrement";

function HistoriqueRecouvrementPage() {
  return <HistoriqueRecouvrement />;
}

export default withAppLayout({
  headerTitle: (t) => t("navigation.history"),
})(HistoriqueRecouvrementPage);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

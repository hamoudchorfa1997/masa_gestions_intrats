import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";

import Image from "next/image";

function Home() {
  return <div>Home Page Content</div>;
}

export default withAppLayout({
  headerTitle: "Home",
  headerDescription: "Welcome to the homepage",
})(Home);

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}

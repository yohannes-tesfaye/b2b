import { getTranslations } from "next-intl/server";
import LegalPage, { type LegalSection } from "@/components/Legal/LegalPage";
import { LEGAL_COMPANY_NAME } from "@/lib/legal";

export async function generateMetadata() {
  const t = await getTranslations("terms");

  return {
    title: t("metaTitle"),
    description: t("metaDescription", { company: LEGAL_COMPANY_NAME }),
  };
}

export default async function TermsPage() {
  const t = await getTranslations("terms");

  const sections: LegalSection[] = [
    {
      id: "overview",
      title: t("title"),
      content: <p>{t("comingSoon")}</p>,
    },
  ];

  return <LegalPage title={t("title")} sections={sections} />;
}

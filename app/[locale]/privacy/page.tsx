import { getTranslations } from "next-intl/server";
import LegalPage, { type LegalSection } from "@/components/Legal/LegalPage";
import { LEGAL_COMPANY_NAME } from "@/lib/legal";

export async function generateMetadata() {
  const t = await getTranslations("privacy");

  return {
    title: t("metaTitle"),
    description: t("metaDescription", { company: LEGAL_COMPANY_NAME }),
  };
}

export default async function PrivacyPage() {
  const t = await getTranslations("privacy");

  const sections: LegalSection[] = [
    {
      id: "overview",
      title: t("title"),
      content: <p>{t("comingSoon")}</p>,
    },
  ];

  return <LegalPage title={t("title")} sections={sections} />;
}

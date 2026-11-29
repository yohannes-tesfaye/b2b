import { getTranslations } from "next-intl/server";
import LegalPage, { type LegalSection } from "@/components/Legal/LegalPage";
import { LEGAL_COMPANY_NAME, LEGAL_CONTACT_EMAIL } from "@/lib/legal";

export async function generateMetadata() {
  const t = await getTranslations("privacy");

  return {
    title: t("metaTitle"),
    description: t("metaDescription", { company: LEGAL_COMPANY_NAME }),
  };
}

export default async function PrivacyPage() {
  const t = await getTranslations("privacy");
  const values = {
    company: LEGAL_COMPANY_NAME,
    email: LEGAL_CONTACT_EMAIL,
  };

  const sections: LegalSection[] = [
    {
      id: "what-we-collect",
      title: t("sections.collect.title"),
      content: <p>{t("sections.collect.body", values)}</p>,
    },
    {
      id: "why-we-use-it",
      title: t("sections.why.title"),
      content: <p>{t("sections.why.body", values)}</p>,
    },
    {
      id: "what-other-users-can-see",
      title: t("sections.visible.title"),
      content: <p>{t("sections.visible.body", values)}</p>,
    },
    {
      id: "service-providers",
      title: t("sections.providers.title"),
      content: <p>{t("sections.providers.body", values)}</p>,
    },
    {
      id: "how-long-we-keep-data",
      title: t("sections.retention.title"),
      content: <p>{t("sections.retention.body", values)}</p>,
    },
    {
      id: "access-and-deletion-requests",
      title: t("sections.access.title"),
      content: <p>{t("sections.access.body", values)}</p>,
    },
    {
      id: "security",
      title: t("sections.security.title"),
      content: <p>{t("sections.security.body", values)}</p>,
    },
    {
      id: "contact",
      title: t("sections.contact.title"),
      content: <p>{t("sections.contact.body", values)}</p>,
    },
  ];

  return <LegalPage title={t("title")} sections={sections} />;
}

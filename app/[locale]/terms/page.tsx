import { getTranslations } from "next-intl/server";
import LegalPage, { type LegalSection } from "@/components/Legal/LegalPage";
import { LEGAL_COMPANY_NAME, LEGAL_CONTACT_EMAIL } from "@/lib/legal";

export async function generateMetadata() {
  const t = await getTranslations("terms");

  return {
    title: t("metaTitle"),
    description: t("metaDescription", { company: LEGAL_COMPANY_NAME }),
  };
}

export default async function TermsPage() {
  const t = await getTranslations("terms");
  const values = {
    company: LEGAL_COMPANY_NAME,
    email: LEGAL_CONTACT_EMAIL,
  };

  const sections: LegalSection[] = [
    {
      id: "about-the-platform",
      title: t("sections.platform.title"),
      content: <p>{t("sections.platform.body", values)}</p>,
    },
    {
      id: "accounts",
      title: t("sections.accounts.title"),
      content: <p>{t("sections.accounts.body", values)}</p>,
    },
    {
      id: "listings",
      title: t("sections.listings.title"),
      content: <p>{t("sections.listings.body", values)}</p>,
    },
    {
      id: "prohibited-use",
      title: t("sections.prohibited.title"),
      content: <p>{t("sections.prohibited.body", values)}</p>,
    },
    {
      id: "deals-and-payments",
      title: t("sections.deals.title"),
      content: <p>{t("sections.deals.body", values)}</p>,
    },
    {
      id: "verification-and-tiers",
      title: t("sections.verification.title"),
      content: <p>{t("sections.verification.body", values)}</p>,
    },
    {
      id: "limitation-of-liability",
      title: t("sections.liability.title"),
      content: <p>{t("sections.liability.body", values)}</p>,
    },
    {
      id: "suspension",
      title: t("sections.suspension.title"),
      content: <p>{t("sections.suspension.body", values)}</p>,
    },
    {
      id: "changes-to-these-terms",
      title: t("sections.changes.title"),
      content: <p>{t("sections.changes.body", values)}</p>,
    },
    {
      id: "contact",
      title: t("sections.contact.title"),
      content: <p>{t("sections.contact.body", values)}</p>,
    },
  ];

  return <LegalPage title={t("title")} sections={sections} />;
}

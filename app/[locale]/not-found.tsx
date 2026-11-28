import { getTranslations } from "next-intl/server";
import { UnderConstruction } from "@/components/under-construction";

export default async function LocaleNotFound() {
  const t = await getTranslations("notFound");

  return (
    <UnderConstruction
      title={t("title")}
      description={t("description")}
      backHome={t("backHome")}
      goBack={t("goBack")}
    />
  );
}

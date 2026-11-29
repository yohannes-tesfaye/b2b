import { getTranslations } from "next-intl/server";

export default async function PrivacyPage() {
  const t = await getTranslations("privacy");

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="w-full max-w-2xl rounded-lg border border-border bg-card p-6 sm:p-10">
        <h1 className="text-2xl font-semibold sm:text-3xl">{t("title")}</h1>
        <p className="mt-3 text-muted-foreground">{t("comingSoon")}</p>
      </div>
    </main>
  );
}

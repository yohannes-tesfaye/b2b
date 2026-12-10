import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { MapPin, ArrowRight } from "lucide-react";
import { getRegionCounts, getAllRegionsWithCounts } from "@/features/regions/queries";

export const dynamic = "force-dynamic";

export default async function RegionsIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as "en" | "am");
  const t = await getTranslations("regions");
  const counts = await getRegionCounts();
  const regions = getAllRegionsWithCounts(counts);
  const loc = locale === "am" ? "am" : "en";

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 lg:py-10">
      <div className="mb-8 space-y-2">
        <p className="text-sm font-medium text-primary">{t("eyebrow")}</p>
        <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">{t("indexTitle")}</h1>
        <p className="text-sm text-muted-foreground lg:text-base">{t("indexDescription")}</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {regions.map((region) => (
          <Link
            key={region.slug}
            href={`/regions/${region.slug}`}
            className="group rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-muted/40"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-semibold leading-tight">
                    {loc === "am" ? region.nameAm : region.name}
                  </h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {t("suppliersCount", { count: region.availableCount })} · {t("demandsCount", { count: region.wantedCount })}
                  </p>
                </div>
              </div>
              <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

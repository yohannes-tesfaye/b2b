import { ArrowRight, MapPin } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getRegionCounts, getAllRegionsWithCounts } from "@/features/regions/queries";
import { buildRegionHref } from "@/features/regions/queries";

export default async function RegionDemandSection() {
  const [t, locale] = await Promise.all([getTranslations("regions"), getLocale()]);
  const counts = await getRegionCounts();
  const regions = getAllRegionsWithCounts(counts)
    .filter((r) => r.wantedCount > 0)
    .sort((a, b) => b.wantedCount - a.wantedCount || a.name.localeCompare(b.name))
    .slice(0, 8);
  const loc = locale === "am" ? "am" : "en";

  if (regions.length === 0) return null;

  return (
    <section className="container-wide py-(--section-space)">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="type-caption text-warm">{t("homeDemandEyebrow")}</p>
          <h2 className="type-section mt-2">{t("homeDemandTitle")}</h2>
        </div>
        <Link
          href="/regions"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          {t("browseAll")}
          <ArrowRight className="size-4" strokeWidth={1.75} />
        </Link>
      </div>

      <div className="mt-(--spacing-12) grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {regions.map((region) => (
          <Link
            key={region.slug}
            href={buildRegionHref(region.slug, { type: "wanted" })}
            className="group rounded-2xl border border-border bg-card p-5 transition-colors hover:border-warm/40 hover:bg-muted/40"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-warm/10 text-warm">
                <MapPin className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-semibold tracking-[-0.02em]">
                  {loc === "am" ? region.nameAm : region.name}
                </h3>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {t("demandsCount", { count: region.wantedCount })}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

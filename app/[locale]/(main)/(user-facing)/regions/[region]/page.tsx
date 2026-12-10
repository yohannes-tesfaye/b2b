import type { Metadata } from "next";
import type { ListingRow } from "@/types/listing";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { prisma } from "@/lib/prisma";
import { publicListingWhere } from "@/features/listings/filters";
import { ProductCard } from "@/components/shared/ProductCard";
import { getEthiopiaRegion } from "@/lib/config/ethiopia-locations";
import { buildRegionHref, getRegionListingsPage, type RegionListingKind } from "@/features/regions/queries";
import { getCategories } from "@/lib/taxonomy";

type SearchParams = Promise<{
  type?: string;
  category?: string;
  city?: string;
  page?: string;
}>;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; region: string }>;
}): Promise<Metadata> {
  const { locale, region } = await params;
  const r = getEthiopiaRegion(region);
  if (!r) return {};
  const name = locale === "am" ? r.nameAm : r.name;
  return {
    title: `${name} | Ethio Trade`,
    description: `${name} listings on Ethio Trade.`,
  };
}

export default async function RegionPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; region: string }>;
  searchParams: SearchParams;
}) {
  const { locale, region: regionSlug } = await params;
  setRequestLocale(locale as "en" | "am");
  const region = getEthiopiaRegion(regionSlug);
  if (!region) notFound();

  const sp = await searchParams;
  const type: RegionListingKind = sp.type === "wanted" ? "wanted" : "available";
  const requestedPage = Number.parseInt(sp.page ?? "1", 10);
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const [t, categories, cityRows] = await Promise.all([
    getTranslations("regions"),
    getCategories(),
    prisma.listing.groupBy({
      by: ["citySlug"],
      where: { ...publicListingWhere(), regionSlug, type, citySlug: { not: null } },
      _count: { _all: true },
    }),
  ]);

  const allowedCategories = new Set(categories.map((c) => c.value));
  const category = sp.category && allowedCategories.has(sp.category) ? sp.category : undefined;

  const availableCities = new Set(
    cityRows.map((r) => r.citySlug).filter((v): v is string => Boolean(v))
  );
  const city = sp.city && availableCities.has(sp.city) ? sp.city : undefined;

  const { items, total, currentPage, totalPages, pageSize } = await getRegionListingsPage({
    regionSlug,
    type,
    category,
    city,
    page,
  });

  const loc = locale === "am" ? "am" : "en";
  const regionName = loc === "am" ? region.nameAm : region.name;
  const showingFrom = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const showingTo = Math.min(currentPage * pageSize, total);
  const hasFilters = Boolean(category || city);

  const categoryOptions = categories.filter((c) => c.value);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 lg:py-8">
      <div className="mb-5 space-y-3">
        <Link
          href="/regions"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("allRegions")}
        </Link>
        <div>
          <p className="text-sm font-medium text-primary">{t("eyebrow")}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight lg:text-3xl">{regionName}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("liveCount", { count: total })}
          </p>
        </div>
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex w-full rounded-xl border bg-muted/40 p-1 sm:w-auto">
          <Link
            href={buildRegionHref(regionSlug, { type: "available", category, city })}
            className={`flex-1 rounded-lg px-4 py-2 text-center text-sm font-medium transition-colors sm:flex-none ${
              type === "available" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t("supplies")}
          </Link>
          <Link
            href={buildRegionHref(regionSlug, { type: "wanted", category, city })}
            className={`flex-1 rounded-lg px-4 py-2 text-center text-sm font-medium transition-colors sm:flex-none ${
              type === "wanted" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t("demands")}
          </Link>
        </div>

        <div className="text-xs text-muted-foreground">
          {total > 0 ? t("showing", { from: showingFrom, to: showingTo, total }) : t("listingsCount", { count: 0 })}
        </div>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <form action="" method="get" className="contents">
          <input type="hidden" name="type" value={type} />
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">{t("filterCategory")}</span>
            <select
              name="category"
              defaultValue={category ?? ""}
              className="h-10 w-full rounded-xl border bg-background px-3 text-sm"
            >
              <option value="">{t("allCategories")}</option>
              {categoryOptions.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">{t("filterCity")}</span>
            <select
              name="city"
              defaultValue={city ?? ""}
              className="h-10 w-full rounded-xl border bg-background px-3 text-sm"
            >
              <option value="">{t("allCities")}</option>
              {region.cities
                .filter((c) => availableCities.size === 0 || availableCities.has(c.slug))
                .map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {loc === "am" ? c.nameAm : c.name}
                  </option>
                ))}
            </select>
          </label>
          <div className="flex items-end gap-2">
            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
            >
              {t("applyFilters")}
            </button>
            {hasFilters && (
              <Link
                href={buildRegionHref(regionSlug, { type })}
                className="inline-flex h-10 items-center justify-center rounded-xl border px-4 text-sm font-medium"
              >
                {t("clearFilters")}
              </Link>
            )}
          </div>
        </form>
      </div>

      {items.length > 0 ? (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((listing) => (
              <ProductCard key={listing.id} listing={listing as unknown as ListingRow} />
            ))}
          </div>

          <div className="mt-6 flex items-center justify-between gap-3">
            {currentPage > 1 ? (
              <Link
                href={buildRegionHref(regionSlug, { type, category, city, page: currentPage - 1 })}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border px-4 text-sm font-medium hover:bg-muted"
              >
                <ChevronLeft className="h-4 w-4" />
                {t("previous")}
              </Link>
            ) : (
              <span />
            )}
            <span className="text-xs text-muted-foreground">
              {currentPage} / {totalPages}
            </span>
            {currentPage < totalPages ? (
              <Link
                href={buildRegionHref(regionSlug, { type, category, city, page: currentPage + 1 })}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border px-4 text-sm font-medium hover:bg-muted"
              >
                {t("next")}
                <ChevronRight className="h-4 w-4" />
              </Link>
            ) : (
              <span />
            )}
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <Search className="h-5 w-5 text-muted-foreground" />
          </div>
          <div>
            <p className="font-semibold">{t("noResults")}</p>
            <p className="mt-1 text-sm text-muted-foreground">{t("noResultsHint")}</p>
          </div>
          <Link
            href={buildRegionHref(regionSlug, { type })}
            className="mt-1 inline-flex h-10 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
          >
            {t("clearFilters")}
          </Link>
        </div>
      )}
    </div>
  );
}

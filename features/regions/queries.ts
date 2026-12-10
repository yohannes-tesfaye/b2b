import "server-only";

import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { publicListingWhere } from "@/features/listings/filters";
import { ETHIOPIA_REGIONS } from "@/lib/config/ethiopia-locations";

export const REGION_PAGE_SIZE = 12;

export type RegionListingKind = "available" | "wanted";

export function buildRegionHref(
  regionSlug: string,
  params: {
    type?: RegionListingKind;
    category?: string;
    city?: string;
    page?: number;
  }
) {
  const sp = new URLSearchParams();
  if (params.type && params.type !== "available") sp.set("type", params.type);
  if (params.category) sp.set("category", params.category);
  if (params.city) sp.set("city", params.city);
  if (params.page && params.page > 1) sp.set("page", String(params.page));
  const qs = sp.toString();
  return `/regions/${regionSlug}${qs ? `?${qs}` : ""}`;
}

export async function getRegionCounts() {
  const rows = await prisma.listing.groupBy({
    by: ["regionSlug", "type"],
    where: {
      ...publicListingWhere(),
      regionSlug: { not: null },
      type: { in: ["available", "wanted"] },
    },
    _count: { _all: true },
  });

  const counts = new Map<string, { available: number; wanted: number }>();
  for (const row of rows) {
    if (!row.regionSlug) continue;
    const entry = counts.get(row.regionSlug) ?? { available: 0, wanted: 0 };
    if (row.type === "available") entry.available = row._count._all;
    if (row.type === "wanted") entry.wanted = row._count._all;
    counts.set(row.regionSlug, entry);
  }
  return counts;
}

export async function getRegionListingsPage(options: {
  regionSlug: string;
  type: RegionListingKind;
  category?: string;
  city?: string;
  page?: number;
}) {
  const { regionSlug, type, category, city } = options;
  const page = Math.max(1, options.page ?? 1);
  const pageSize = REGION_PAGE_SIZE;

  const filters: Prisma.ListingWhereInput = {
    ...(category ? { category } : {}),
    ...(city ? { citySlug: city } : {}),
  };

  const where: Prisma.ListingWhereInput = {
    ...publicListingWhere(),
    regionSlug,
    type,
    ...filters,
  };

  const [total, items] = await Promise.all([
    prisma.listing.count({ where }),
    prisma.listing.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        type: true,
        title: true,
        category: true,
        quantity: true,
        location: true,
        countryCode: true,
        regionSlug: true,
        citySlug: true,
        images: true,
        price: true,
        currency: true,
        expiresAt: true,
        createdAt: true,
        originCountry: true,
      },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);

  return { items, total, pageSize, currentPage, totalPages };
}

export function getRegionCategoryOptions() {
  // categories are stored as slugs on listings; labels resolved by existing helpers
  return null;
}

export function getAllRegionsWithCounts(
  counts: Map<string, { available: number; wanted: number }>
) {
  return ETHIOPIA_REGIONS.map((region) => {
    const c = counts.get(region.slug) ?? { available: 0, wanted: 0 };
    return {
      ...region,
      availableCount: c.available,
      wantedCount: c.wanted,
      total: c.available + c.wanted,
    };
  });
}

"use client";

import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Lock, Package, Search } from "lucide-react";
import { ListingGridItem } from "./ListingGridItem";
import { type PublicProfileListing } from "./types";

interface ListingGridProps {
  listings: PublicProfileListing[];
  isPrivate?: boolean;
  isOwner?: boolean;
  showFilters?: boolean;
  sellerVerified?: boolean;
  sellerId?: string;
}

export function ListingGrid({
  listings,
  isPrivate = false,
  isOwner = false,
  showFilters = false,
  sellerVerified = false,
  sellerId,
}: ListingGridProps) {
  const t = useTranslations("publicProfile");
  const [filter, setFilter] = useState<"all" | "available" | "wanted">("all");

  const filtered =
    filter === "all" ? listings : listings.filter((l) => l.type === filter);

  const title = isPrivate
    ? t("listings.privateTitle")
    : t("listings.title");

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-baseline gap-2">
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          <span className="text-xs text-muted-foreground">
            {t("listings.count", { count: filtered.length })}
          </span>
        </div>

        {showFilters && listings.length > 0 ? (
          <div className="inline-flex w-fit items-center gap-0.5 rounded-full border border-border bg-card p-0.5">
            {(["all", "available", "wanted"] as const).map((key) => {
              const active = filter === key;
              const count =
                key === "all"
                  ? listings.length
                  : listings.filter((l) => l.type === key).length;
              const label =
                key === "all"
                  ? t("listings.all")
                  : key === "available"
                  ? t("listings.available")
                  : t("listings.wanted");
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(key)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {label}
                  <span
                    className={cn(
                      "text-[10px] tabular-nums",
                      active ? "opacity-80" : "opacity-60"
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      {listings.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border bg-card/50 px-4 py-10 text-center">
          {isPrivate ? (
            <Lock className="h-8 w-8 text-muted-foreground" />
          ) : (
            <Package className="h-8 w-8 text-muted-foreground" />
          )}
          <p className="text-sm font-medium text-foreground">
            {isPrivate
              ? t("listings.privateEmpty")
              : isOwner
              ? t("listings.emptyOwner")
              : t("listings.emptyPublic")}
          </p>
          {!isPrivate && isOwner ? (
            <p className="text-xs text-muted-foreground">
              {t("listings.emptyOwnerHint")}
            </p>
          ) : null}
          {!isPrivate && !isOwner ? (
            <p className="text-xs text-muted-foreground">
              {t("listings.emptyPublicHint")}
            </p>
          ) : null}
          {!isPrivate && isOwner ? (
            <Button
              className="mt-1"
              render={<Link href="/dashboard/listings/new" />}
              nativeButton={false}
            >
              {t("listings.postListing")}
            </Button>
          ) : null}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border bg-card/50 px-4 py-10 text-center">
          <Search className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            {t("listings.emptyFiltered")}
          </p>
          <Button variant="outline" onClick={() => setFilter("all")}>
            {t("listings.clearFilter")}
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-[repeat(auto-fit,minmax(230px,1fr))] md:gap-3">
          {filtered.map((listing, index) => (
            <ListingGridItem
              key={listing.id}
              priority={index < 2}
              listing={listing}
              isPrivate={isPrivate}
              isOwner={isOwner}
              showMetrics={isOwner}
              sellerVerified={sellerVerified}
              sellerId={sellerId}
            />
          ))}
        </div>
      )}
    </div>
  );
}

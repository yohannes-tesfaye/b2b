'use client';

import { useTransition } from "react";
import { useRouter } from "@/hooks/use-router";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import {
  Lock,
  Camera,
  Eye,
  MessageSquare,
  Star,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTranslations, useFormatter } from "next-intl";
import { startChatWithSeller } from "@/utils/inquiries/actions";
import {
  categoryLabel,
  daysLeft,
  effectiveStatus,
  LISTING_STATUS_META,
  DEFAULT_LISTING_RATING,
} from "@/lib/listings";
import { countryCodeFromName } from "@/lib/countries";
import { CountryFlag } from "@/components/shared/CountryFlag";
import { type PublicProfileListing } from "./types";

const PLACEHOLDER =
  "https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=400&auto=format&fit=crop&q=80";

export function ListingGridItem({
  listing,
  isPrivate = false,
  isOwner = false,
  showMetrics = false,
  sellerVerified = false,
  sellerId,
  priority = false,
}: {
  listing: PublicProfileListing;
  isPrivate?: boolean;
  isOwner?: boolean;
  showMetrics?: boolean;
  sellerVerified?: boolean;
  sellerId?: string;
  priority?: boolean;
}) {
  const t = useTranslations("publicProfile");
  const format = useFormatter();
  const router = useRouter();
  const [isContacting, startContact] = useTransition();

  const image = listing.images?.[0] || PLACEHOLDER;
  const isWanted = listing.type === "wanted";
  const href = `/products/${listing.id}`;

  const status = effectiveStatus(listing);
  const statusMeta = LISTING_STATUS_META[status as keyof typeof LISTING_STATUS_META];

  const days = daysLeft(listing.expiresAt);
  let daysLabel: string;
  if (days === null) {
    daysLabel = "-";
  } else if (days < 0) {
    daysLabel = t("listings.expired");
  } else {
    daysLabel = t("listings.daysLeft", { days });
  }

  const priceText = isWanted
    ? listing.budgetRange || t("listings.budgetOpen")
    : listing.price || t("listings.priceOnRequest");

  const priceWithCurrency =
    !isWanted && listing.currency && listing.price
      ? `${listing.currency} ${listing.price}`
      : priceText;

  const countryName =
    listing.originCountry?.trim() ||
    listing.location.split(",").pop()?.trim() ||
    listing.location;
  const resolvedCountryCode =
    listing.countryCode || countryCodeFromName(countryName);
  const city =
    listing.location && listing.location !== countryName
      ? listing.location.replace(new RegExp(`,?\\s*${countryName}\\s*$`), "").trim()
      : "";

  const formattedRating = format.number(DEFAULT_LISTING_RATING, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  const handleContact = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (!sellerId) return;
    startContact(async () => {
      try {
        const result = await startChatWithSeller(sellerId);
        if (result.error) {
          toast.error(result.error);
          return;
        }
        if (result.redirectTo) {
          router.replace(result.redirectTo);
        }
      } catch {
        toast.error("Something went wrong. Please try again.");
      }
    });
  };

  const anonymousBadge = listing.anonymous ? (
    <span className="rounded-full bg-muted px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
      {t("listings.anonymous")}
    </span>
  ) : null;

  const statusBadge = (
    <Badge variant={statusMeta?.variant ?? "outline"} className="text-[9px]">
      {t(`status.${status}` as never)}
    </Badge>
  );

  const contactLabel = isContacting ? (
    <>
      <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
      {t("listings.contacting")}
    </>
  ) : (
    t("listings.contact")
  );

  // Read-only placeholder rating, shown as one star + the number on listing cards.
  /** Shared thumbnail: inset tile on phones, flush cover on the vertical card. */
  const thumbnail = ({
    className,
    sizes,
    showPrice = false,
  }: {
    className: string;
    sizes: string;
    showPrice?: boolean;
  }) => (
    <Link href={href} aria-hidden tabIndex={-1} className={className}>
      <Image
        src={image}
        alt=""
        fill
        sizes={sizes}
        className="object-cover transition-transform duration-300 group-hover:scale-105"
        unoptimized
        priority={priority}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/45 to-transparent" />

      <Badge
        className={`absolute left-1.5 top-1.5 rounded-full border-0 px-1.5 py-0 text-[9px] font-semibold uppercase tracking-wide text-white shadow-sm sm:px-2 sm:py-0.5 sm:text-[10px] ${
          isWanted ? "bg-blue-600" : "bg-emerald-600"
        }`}
      >
        {isWanted ? t("listings.wanted") : t("listings.available")}
      </Badge>

      {listing.images && listing.images.length > 1 ? (
        <span className="absolute right-1.5 top-1.5 inline-flex items-center gap-0.5 rounded-full bg-black/55 px-1.5 py-0.5 text-[9px] font-medium text-white backdrop-blur sm:text-[10px]">
          <Camera className="h-2.5 w-2.5 sm:h-3 sm:w-3" /> {listing.images.length}
        </span>
      ) : null}

      {sellerVerified && !isPrivate ? (
        <span className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded-full bg-brand/95 px-1 py-0.5 text-[9px] font-semibold text-brand-foreground backdrop-blur sm:px-2 sm:text-[10px]">
          <ShieldCheck className="h-3 w-3" />
          <span className="hidden sm:inline">{t("header.verified")}</span>
        </span>
      ) : null}

      {showPrice && !isWanted && listing.price ? (
        <span className="absolute bottom-2 right-2 max-w-[85%] truncate rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur">
          {priceWithCurrency}
        </span>
      ) : null}

      {isPrivate ? (
        <div className="absolute inset-0 flex items-center justify-center bg-black/45">
          <div className="flex flex-col items-center gap-1">
            <Lock className="h-5 w-5 text-white/85" />
            <span className="text-[10px] font-medium capitalize text-white/85">
              {listing.status}
            </span>
          </div>
        </div>
      ) : null}
    </Link>
  );

  const ownerMetrics =
    isOwner && showMetrics ? (
      <div className="mt-3 flex items-center gap-3 border-t border-border/60 pt-2 text-[10px] text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Eye className="h-3 w-3" />
          {listing.views}
        </span>
        <span className="inline-flex items-center gap-1">
          <MessageSquare className="h-3 w-3" />
          {listing.inquiries}
        </span>
      </div>
    ) : null;

  return (
    <>
      {/* Phones: compact horizontal row */}
      <article className="group flex gap-3 overflow-hidden rounded-2xl border border-border bg-card p-2.5 transition-colors hover:border-brand/40 hover:shadow-sm md:hidden">
        {thumbnail({
          className:
            "relative min-h-24 w-24 shrink-0 self-stretch overflow-hidden rounded-xl bg-muted",
          sizes: "96px",
        })}

        <div className="flex min-w-0 flex-1 flex-col">
          <Link
            href={href}
            className="min-w-0 rounded-md focus-visible:outline-none focus-visible:underline"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                {listing.category ? (
                  <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-brand">
                    {categoryLabel(listing.category)}
                  </p>
                ) : null}
                {anonymousBadge}
              </div>

              {/* Rating placeholder, kept as a visual cue. */}
              <span
                className="inline-flex shrink-0 items-center gap-0.5 text-[10px] font-semibold text-muted-foreground"
                aria-label={t("listings.rating", { rating: formattedRating })}
              >
                <Star className="h-3 w-3 fill-warm text-warm" />
                {formattedRating}
              </span>
            </div>

            <h3
              className="mt-0.5 line-clamp-2 text-[13px] font-semibold leading-snug text-card-foreground group-hover:underline"
              title={listing.title}
            >
              {listing.title}
            </h3>

            <p className="mt-1 truncate text-[13px] font-bold text-foreground">
              {priceWithCurrency}
            </p>

            {countryName ? (
              <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                {resolvedCountryCode ? (
                  <CountryFlag code={resolvedCountryCode} />
                ) : null}
                <span className="truncate font-medium">{countryName}</span>
                {city ? (
                  <span className="hidden truncate text-muted-foreground/80 sm:inline">
                    · {city}
                  </span>
                ) : null}
              </div>
            ) : null}
          </Link>

          <div className="mt-auto flex flex-nowrap items-end justify-between gap-x-2 pt-2">
            <div className="min-w-0">
              <p className="text-[9px] uppercase tracking-wide text-muted-foreground">
                {t("listings.quantity")}
              </p>
              <p
                className="truncate text-[11px] font-semibold text-foreground"
                title={listing.quantity || undefined}
              >
                {listing.quantity || "-"}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span className="whitespace-nowrap text-[10px] text-muted-foreground">
                {isPrivate ? statusBadge : daysLabel}
              </span>

              {sellerId ? (
                isOwner ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 rounded-full px-3 text-[11px] font-semibold"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      router.push(`/dashboard/listings/${listing.id}/edit`);
                    }}
                  >
                    {t("listings.edit")}
                  </Button>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    className="h-8 rounded-full px-3 text-[11px] font-semibold"
                    disabled={isContacting}
                    onClick={handleContact}
                  >
                    {contactLabel}
                  </Button>
                )
              ) : null}
            </div>
          </div>

          {ownerMetrics}
        </div>
      </article>

      {/* Tablet and up: image on top, details stacked underneath */}
      <article className="group hidden flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-brand/40 hover:shadow-sm md:flex md:max-w-[340px]">
        {thumbnail({
          className:
            "relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-muted",
          sizes: "(max-width: 1023px) 40vw, 340px",
          showPrice: true,
        })}

        <div className="flex flex-1 flex-col p-4">
          <Link
            href={href}
            className="flex min-w-0 flex-col focus-visible:outline-none focus-visible:underline"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                {listing.category ? (
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-brand">
                    {categoryLabel(listing.category)}
                  </p>
                ) : null}
                {anonymousBadge}
              </div>

              <span
                className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-semibold text-muted-foreground"
                aria-label={t("listings.rating", { rating: formattedRating })}
              >
                <Star className="h-3.5 w-3.5 fill-warm text-warm" />
                {formattedRating}
              </span>
            </div>

            <h3
              className="mt-1 line-clamp-2 text-[15px] font-semibold leading-snug text-card-foreground group-hover:underline"
              title={listing.title}
            >
              {listing.title}
            </h3>

            <p className="mt-1.5 truncate text-sm font-bold text-foreground">
              {priceWithCurrency}
            </p>

            {countryName ? (
              <div className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                {resolvedCountryCode ? (
                  <CountryFlag code={resolvedCountryCode} />
                ) : null}
                <span className="truncate font-medium">{countryName}</span>
                {city ? (
                  <span className="truncate text-muted-foreground/80">
                    · {city}
                  </span>
                ) : null}
              </div>
            ) : null}
          </Link>

          <div className="mt-4 space-y-1.5">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                {t("listings.quantity")}
              </p>
              <p
                className="truncate text-[13px] font-semibold text-foreground"
                title={listing.quantity || undefined}
              >
                {listing.quantity || "-"}
              </p>
            </div>
            <p className="text-xs text-muted-foreground">
              {isPrivate ? statusBadge : daysLabel}
            </p>
          </div>

          {sellerId ? (
            <div className="mt-auto pt-4">
              {isOwner ? (
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 w-full rounded-lg text-sm font-semibold"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    router.push(`/dashboard/listings/${listing.id}/edit`);
                  }}
                >
                  {t("listings.edit")}
                </Button>
              ) : (
                <Button
                  type="button"
                  className="h-10 w-full rounded-lg text-sm font-semibold"
                  disabled={isContacting}
                  onClick={handleContact}
                >
                  {contactLabel}
                </Button>
              )}
            </div>
          ) : null}

          {ownerMetrics}
        </div>
      </article>
    </>
  );
}

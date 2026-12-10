/** Central lifecycle config. No per-tier override yet; comment below marks the hook. */
export const LISTING_STATUSES = [
  "pending",
  "active",
  "rejected",
  "expired",
  "closed",
  "sold",
  "hidden",
] as const;

export type ListingLifecycleStatus = (typeof LISTING_STATUSES)[number];

/** Statuses visible on public pages (still subject to expiry). */
export const PUBLIC_LISTING_STATUSES = ["active"] as const;

/** Owner-manageable tabs on the dashboard (Drafts intentionally omitted: no server draft state). */
export const OWNER_LISTING_TABS = [
  "active",
  "expiring",
  "expired",
  "sold",
  "hidden",
  "pending",
  "rejected",
  "closed",
] as const;

export const DEFAULT_LISTING_RENEWAL_DAYS = 30;
export const LISTING_EXPIRY_REMINDER_DAYS = 3;

export const SITE_SETTING_LISTING_RENEWAL_DAYS = "listingRenewalDays";

/** Resolve renewal days. Per-tier override will plug in here later (tier -> days). */
export function resolveListingRenewalDays(platformDays: number, _userTier?: string): number {
  void _userTier;
  return platformDays;
}

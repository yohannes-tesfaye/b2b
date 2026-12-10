import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  DEFAULT_LISTING_RENEWAL_DAYS,
  SITE_SETTING_LISTING_RENEWAL_DAYS,
  resolveListingRenewalDays,
} from "@/lib/config/listing-lifecycle";

export { initialListingStatus } from "./approval-status";

export const REQUIRE_LISTING_APPROVAL_KEY = "requireListingApproval";

/** Tag used to invalidate the cached read when an admin flips the switch. */
export const SITE_SETTINGS_TAG = "site-settings";

/**
 * Cached for a short window so publishing a listing does not add a settings
 * query to every request. The admin action invalidates the tag immediately.
 */
export const getRequireListingApproval = unstable_cache(
  async () => {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: REQUIRE_LISTING_APPROVAL_KEY },
      select: { value: true },
    });
    return setting?.value === "true";
  },
  ["site-setting", REQUIRE_LISTING_APPROVAL_KEY],
  { tags: [SITE_SETTINGS_TAG], revalidate: 30 }
);

function parseRenewalDays(value: string | null | undefined): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 1) return DEFAULT_LISTING_RENEWAL_DAYS;
  return Math.min(365, Math.floor(n));
}

/** Platform-wide renewal period (days). Per-tier override comes later. */
export const getListingRenewalDays = unstable_cache(
  async () => {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: SITE_SETTING_LISTING_RENEWAL_DAYS },
      select: { value: true },
    });
    // Per-tier override will plug in here later (pass user tier).
    return resolveListingRenewalDays(parseRenewalDays(setting?.value));
  },
  ["site-setting", SITE_SETTING_LISTING_RENEWAL_DAYS],
  { tags: [SITE_SETTINGS_TAG], revalidate: 30 }
);

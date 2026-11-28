import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";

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

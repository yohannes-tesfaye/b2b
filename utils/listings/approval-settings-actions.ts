"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/dashboard-access";
import { adminRoles } from "@/lib/permissions";
import { parseRoles } from "@/lib/profile";
import { prisma } from "@/lib/prisma";
import {
  REQUIRE_LISTING_APPROVAL_KEY,
  SITE_SETTINGS_TAG,
} from "@/features/listings/settings";
import { SITE_SETTING_LISTING_RENEWAL_DAYS } from "@/lib/config/listing-lifecycle";

const inputSchema = z.object({
  requireApproval: z.boolean(),
});

const renewalDaysSchema = z.object({
  days: z.number().int().min(1).max(365),
});

/**
 * Admin-only switch for new-listing moderation. `requireAdmin()` currently
 * lets any signed-in user through during development, so the role check is
 * repeated here explicitly.
 */
export async function setRequireListingApproval(input: {
  requireApproval: boolean;
}): Promise<void> {
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error("Invalid approval setting");
  }

  const user = await requireAdmin();
  const roles = parseRoles(user.role);
  if (!roles.some((role) => adminRoles.includes(role))) {
    throw new Error("Forbidden");
  }

  const value = parsed.data.requireApproval ? "true" : "false";

  await prisma.siteSetting.upsert({
    where: { key: REQUIRE_LISTING_APPROVAL_KEY },
    create: {
      key: REQUIRE_LISTING_APPROVAL_KEY,
      value,
      updatedById: user.id,
    },
    update: { value, updatedById: user.id },
  });

  revalidateTag(SITE_SETTINGS_TAG, { expire: 0 });
  revalidatePath("/[locale]/admin/listings", "page");
}

/** Admin-only: platform-wide listing renewal period (days). */
export async function setListingRenewalDays(input: { days: number }): Promise<void> {
  const parsed = renewalDaysSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error("Invalid renewal period");
  }

  const user = await requireAdmin();
  const roles = parseRoles(user.role);
  if (!roles.some((role) => adminRoles.includes(role))) {
    throw new Error("Forbidden");
  }

  await prisma.siteSetting.upsert({
    where: { key: SITE_SETTING_LISTING_RENEWAL_DAYS },
    create: {
      key: SITE_SETTING_LISTING_RENEWAL_DAYS,
      value: String(parsed.data.days),
      updatedById: user.id,
    },
    update: { value: String(parsed.data.days), updatedById: user.id },
  });

  revalidateTag(SITE_SETTINGS_TAG, { expire: 0 });
  revalidatePath("/[locale]/admin/listings", "page");
}

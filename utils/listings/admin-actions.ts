"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { addDays } from "@/lib/listings";
import { getListingRenewalDays } from "@/features/listings/settings";
import { sendEmail } from "@/lib/email";
import { notifyFollowersOfListing } from "@/lib/notifications";
import { adminRoles } from "@/lib/permissions";
import { parseRoles } from "@/lib/profile";
import {
  listingBulkRejectionSchema,
  listingModerationNoteSchema,
  listingRejectionSchema,
} from "@/lib/validation/listing";

async function requireAdminUser() {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");
  const roles = parseRoles(user.role);
  if (!roles.some((role) => adminRoles.includes(role))) {
    throw new Error("Forbidden");
  }
  return user;
}

function revalidateAllListings() {
  revalidatePath("/[locale]/admin/listings", "page");
  revalidatePath("/[locale]/admin", "page");
  revalidatePath("/[locale]/listings", "page");
  revalidatePath("/[locale]/listings/[id]", "page");
  revalidatePath("/[locale]/dashboard", "page");
  revalidatePath("/[locale]/dashboard/listings", "page");
  revalidatePath("/[locale]", "layout");
}

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  // Listings are auto-approved, but admins can still approve anything pending.
  active: ["pending", "expired", "sold", "hidden", "closed"],
  // Nothing is submitted for review anymore, but admins can still take down a
  // live (or closed/expired) listing.
  rejected: ["pending", "active", "closed", "expired", "hidden", "sold"],
  closed: ["pending", "active", "rejected", "expired", "sold", "hidden"],
  expired: ["active", "pending", "sold", "hidden", "closed"],
  hidden: ["active", "pending", "expired", "sold", "closed", "rejected"],
  sold: ["active", "expired", "hidden", "closed"],
};

function assertTransition(from: string, to: string) {
  const allowed = ALLOWED_TRANSITIONS[to] ?? [];
  if (!allowed.includes(from)) {
    throw new Error(
      `Cannot change a ${from} listing to ${to}. Refresh and try again.`
    );
  }
}

function normaliseIds(ids: string[]) {
  const unique = Array.from(new Set(ids.map((id) => id.trim()).filter(Boolean)));
  if (!unique.length) throw new Error("Select at least one listing.");
  if (unique.length > 100) {
    throw new Error("Select up to 100 listings at a time.");
  }
  return unique;
}

export async function approveListing(id: string): Promise<void> {
  const reviewer = await requireAdminUser();
  const now = new Date();
  const renewalDays = await getListingRenewalDays();

  const listing = await prisma.listing.findUnique({
    where: { id },
    select: { id: true, status: true, durationDays: true, title: true, user: { select: { email: true, name: true } } },
  });
  if (!listing) throw new Error("Listing not found");

  await prisma.$transaction(async (tx) => {
    assertTransition(listing.status, "active");

    await tx.listing.update({
      where: { id },
      data: {
        status: "active",
        rejectionReason: null,
        reviewedById: reviewer.id,
        reviewedAt: now,
        // Platform renewal period (per-tier override will plug in later).
        expiresAt: addDays(now, renewalDays),
      },
    });
    await tx.listingStatusHistory.create({
      data: {
        listingId: id,
        fromStatus: listing.status,
        toStatus: "active",
        changedById: reviewer.id,
      },
    });
  });

  if (listing.user?.email) {
    await sendEmail({
      to: listing.user.email,
      subject: "Your listing was approved",
      html: `<p>Hi ${listing.user.name ?? ""},</p><p>Your listing "${listing.title}" has been approved and is now live.</p>`,
    });
  }
  await notifyFollowersOfListing(id);
  revalidateAllListings();
}

export async function rejectListing(id: string, reason: string): Promise<void> {
  const reviewer = await requireAdminUser();
  const parsed = listingRejectionSchema.safeParse({ reason });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "A reason is required.");
  }
  const now = new Date();

  const listing = await prisma.listing.findUnique({
    where: { id },
    select: { id: true, status: true, title: true, user: { select: { email: true, name: true } } },
  });
  if (!listing) throw new Error("Listing not found");
  assertTransition(listing.status, "rejected");

  await prisma.$transaction(async (tx) => {
    await tx.listing.update({
      where: { id },
      data: {
        status: "rejected",
        rejectionReason: parsed.data.reason,
        reviewedById: reviewer.id,
        reviewedAt: now,
      },
    });
    await tx.listingStatusHistory.create({
      data: {
        listingId: id,
        fromStatus: listing.status,
        toStatus: "rejected",
        reason: parsed.data.reason,
        changedById: reviewer.id,
      },
    });
  });

  if (listing.user?.email) {
    await sendEmail({
      to: listing.user.email,
      subject: "Your listing was rejected",
      html: `<p>Hi ${listing.user.name ?? ""},</p><p>Your listing "${listing.title}" was rejected. Reason: ${parsed.data.reason}</p>`,
    });
  }
  revalidateAllListings();
}

export async function adminCloseListing(id: string): Promise<void> {
  const reviewer = await requireAdminUser();
  const now = new Date();

  await prisma.$transaction(async (tx) => {
    const listing = await tx.listing.findUnique({
      where: { id },
      select: { id: true, status: true },
    });
    if (!listing) throw new Error("Listing not found");
    assertTransition(listing.status, "closed");

    await tx.listing.update({
      where: { id },
      data: {
        status: "closed",
        reviewedById: reviewer.id,
        reviewedAt: now,
      },
    });
    await tx.listingStatusHistory.create({
      data: {
        listingId: id,
        fromStatus: listing.status,
        toStatus: "closed",
        changedById: reviewer.id,
      },
    });
  });

  revalidateAllListings();
}

export async function adminExpireListing(id: string): Promise<void> {
  const reviewer = await requireAdminUser();
  const now = new Date();

  await prisma.$transaction(async (tx) => {
    const listing = await tx.listing.findUnique({ where: { id }, select: { id: true, status: true } });
    if (!listing) throw new Error("Listing not found");
    assertTransition(listing.status, "expired");

    await tx.listing.update({
      where: { id },
      data: { status: "expired", reviewedById: reviewer.id, reviewedAt: now, expiresAt: now },
    });
    await tx.listingStatusHistory.create({
      data: { listingId: id, fromStatus: listing.status, toStatus: "expired", reason: "expired by admin", changedById: reviewer.id },
    });
  });

  revalidateAllListings();
}

export async function adminRestoreListing(id: string): Promise<void> {
  const reviewer = await requireAdminUser();
  const now = new Date();
  const renewalDays = await getListingRenewalDays();

  await prisma.$transaction(async (tx) => {
    const listing = await tx.listing.findUnique({ where: { id }, select: { id: true, status: true } });
    if (!listing) throw new Error("Listing not found");
    assertTransition(listing.status, "active");

    await tx.listing.update({
      where: { id },
      data: {
        status: "active",
        rejectionReason: null,
        reviewedById: reviewer.id,
        reviewedAt: now,
        expiresAt: addDays(now, renewalDays),
        reminderSentAt: null,
        expiryNoticeSentAt: null,
      },
    });
    await tx.listingStatusHistory.create({
      data: { listingId: id, fromStatus: listing.status, toStatus: "active", reason: "restored by admin", changedById: reviewer.id },
    });
  });

  await notifyFollowersOfListing(id);
  revalidateAllListings();
}

export async function adminHideListing(id: string): Promise<void> {
  const reviewer = await requireAdminUser();
  const now = new Date();

  await prisma.$transaction(async (tx) => {
    const listing = await tx.listing.findUnique({ where: { id }, select: { id: true, status: true } });
    if (!listing) throw new Error("Listing not found");
    assertTransition(listing.status, "hidden");

    await tx.listing.update({
      where: { id },
      data: { status: "hidden", reviewedById: reviewer.id, reviewedAt: now },
    });
    await tx.listingStatusHistory.create({
      data: { listingId: id, fromStatus: listing.status, toStatus: "hidden", reason: "hidden by admin (fake/removed)", changedById: reviewer.id },
    });
  });

  revalidateAllListings();
}

export async function adminDeleteListing(id: string): Promise<void> {
  await requireAdminUser();
  const result = await prisma.listing.deleteMany({ where: { id } });
  if (!result.count) throw new Error("Listing not found");
  revalidateAllListings();
}

export async function bulkApproveListings(
  ids: string[]
): Promise<{ updated: number }> {
  const reviewer = await requireAdminUser();
  const listingIds = normaliseIds(ids);
  const now = new Date();
  const renewalDays = await getListingRenewalDays();
  let updated = 0;
  let approved: { title: string; user: { email: string; name: string | null } | null }[] = [];

  await prisma.$transaction(async (tx) => {
    const listings = await tx.listing.findMany({
      where: { id: { in: listingIds }, status: "pending" },
      select: { id: true, status: true, durationDays: true, title: true, user: { select: { email: true, name: true } } },
    });

    for (const listing of listings) {
      await tx.listing.update({
        where: { id: listing.id },
        data: {
          status: "active",
          rejectionReason: null,
          reviewedById: reviewer.id,
          reviewedAt: now,
          // Platform renewal period (per-tier override will plug in later).
          expiresAt: addDays(now, renewalDays),
        },
      });
      await tx.listingStatusHistory.create({
        data: {
          listingId: listing.id,
          fromStatus: listing.status,
          toStatus: "active",
          changedById: reviewer.id,
        },
      });
    }

    updated = listings.length;
    approved = listings.map((l) => ({ title: l.title, user: l.user }));
  });

  for (const l of approved) {
    if (l.user?.email) {
      await sendEmail({
        to: l.user.email,
        subject: "Your listing was approved",
        html: `<p>Hi ${l.user.name ?? ""},</p><p>Your listing "${l.title}" has been approved and is now live.</p>`,
      });
    }
  }
  revalidateAllListings();
  return { updated };
}

export async function bulkRejectListings(
  ids: string[],
  reason: string
): Promise<{ updated: number }> {
  const reviewer = await requireAdminUser();
  const parsed = listingBulkRejectionSchema.safeParse({ ids, reason });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "A reason is required.");
  }
  const listingIds = normaliseIds(parsed.data.ids);
  const now = new Date();
  let updated = 0;

  let rejected: { title: string; user: { email: string; name: string | null } | null }[] = [];

  await prisma.$transaction(async (tx) => {
    const listings = await tx.listing.findMany({
      where: { id: { in: listingIds }, status: { in: ["pending", "active"] } },
      select: { id: true, status: true, title: true, user: { select: { email: true, name: true } } },
    });

    for (const listing of listings) {
      await tx.listing.update({
        where: { id: listing.id },
        data: {
          status: "rejected",
          rejectionReason: parsed.data.reason,
          reviewedById: reviewer.id,
          reviewedAt: now,
        },
      });
      await tx.listingStatusHistory.create({
        data: {
          listingId: listing.id,
          fromStatus: listing.status,
          toStatus: "rejected",
          reason: parsed.data.reason,
          changedById: reviewer.id,
        },
      });
    }

    updated = listings.length;
    rejected = listings.map((l) => ({ title: l.title, user: l.user }));
  });

  for (const l of rejected) {
    if (l.user?.email) {
      await sendEmail({
        to: l.user.email,
        subject: "Your listing was rejected",
        html: `<p>Hi ${l.user.name ?? ""},</p><p>Your listing "${l.title}" was rejected. Reason: ${parsed.data.reason}</p>`,
      });
    }
  }
  revalidateAllListings();
  return { updated };
}

export async function updateListingModerationNotes(
  id: string,
  notes: string
): Promise<void> {
  await requireAdminUser();
  const parsed = listingModerationNoteSchema.safeParse({ notes });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid notes.");
  }

  const result = await prisma.listing.updateMany({
    where: { id },
    data: { moderationNotes: parsed.data.notes || null },
  });
  if (!result.count) throw new Error("Listing not found");

  revalidateAllListings();
}

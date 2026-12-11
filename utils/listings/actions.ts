"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { addDays, effectiveStatus, isExpiringSoon } from "@/lib/listings";
import {
  getRequireListingApproval,
  getListingRenewalDays,
  initialListingStatus,
} from "@/features/listings/settings";
import { buildListingSearchText } from "@/lib/search";
import { notifyFollowersOfListing } from "@/lib/notifications";
import { parseTagSlugs, tagSlugToLabel } from "@/lib/slug";
import { countryName } from "@/lib/countries";
import {
  LISTING_FORM_FIELD_KEYS,
  listingIssuesToFieldErrors,
  listingSchema,
  type ListingFormValues,
  type ListingFormState,
} from "@/lib/validation/listing";

const SENSITIVE_KEY = /pass(word)?|secret|token|cookie|authorization/i;

/** Snapshot FormData for logs, with obvious secrets redacted. */
function readFormData(formData: FormData) {
  const data: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    data[key] = SENSITIVE_KEY.test(key) ? "[redacted]" : String(value);
  }
  return data;
}

function newCallId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Pull the useful parts out of Prisma/driver errors without losing the raw error. */
function describeError(error: unknown) {
  const value = error as {
    name?: string;
    code?: string;
    message?: string;
    meta?: unknown;
    cause?: unknown;
  };
  return {
    name: value?.name ?? typeof error,
    code: value?.code ?? null,
    message: value?.message ?? String(error),
    meta: value?.meta ?? null,
    cause: value?.cause ?? null,
  };
}

function parseListingForm(formData: FormData) {
  // Build input from a canonical key list so FormData parsing can never drift
  // from `listingSchema`. Missing fields fall back to "".
  const data: Record<string, string> = {};
  for (const key of LISTING_FORM_FIELD_KEYS) {
    data[key] = String(formData.get(key) ?? "");
  }
  return listingSchema.safeParse(data);
}

function listingPayload(values: ListingFormValues) {
  const wanted = values.type === "wanted";
  // Both listing types can carry images (uploaded data URLs or links).
  const images = values.images
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const regionSlug = values.regionSlug || null;
  const citySlug = values.citySlug || null;

  return {
    type: values.type,
    // Hides the company profile on the public listing when true.
    anonymous: values.anonymous,
    title: values.title,
    description: values.description,
    category: values.category,
    quantity: values.quantity,
    location: values.location,
    countryCode: "ET",
    regionSlug,
    citySlug,
    durationDays: values.durationDays,
    qualityStandard: wanted ? values.qualityStandard : null,
    deliveryTimeline: wanted ? values.deliveryTimeline : null,
    preferredRegion: wanted ? values.preferredRegion : null,
    budgetRange: wanted ? values.budgetRange : null,
    technicalDocument: wanted ? values.technicalDocument || null : null,
    images,
    price: wanted ? null : values.price,
    deliveryOptions: wanted ? null : values.deliveryOptions,
    technicalSpecs: wanted ? null : values.technicalSpecs || null,
    // `currency` is NOT NULL with an ETB default in the deployed table, so an
    // empty value must be omitted rather than sent as null.
    currency: wanted ? undefined : values.currency || undefined,
    moq: wanted ? null : values.moq || null,
    certifications: wanted ? null : values.certifications || null,
    incoterms: wanted ? null : values.incoterms || null,
    originCountry: wanted ? null : values.originCountry || null,
    customFields: values.customFields,
  };
}

async function syncListingExtras(
  listingId: string,
  values: ListingFormValues,
  user: { companyName?: string | null }
) {
  const tagSlugs = parseTagSlugs(values.tags);

  if (tagSlugs.length) {
    await prisma.tag.createMany({
      data: tagSlugs.map((slug) => ({ slug, name: tagSlugToLabel(slug) })),
      skipDuplicates: true,
    });
  }

  const tags = tagSlugs.length
    ? await prisma.tag.findMany({
        where: { slug: { in: tagSlugs } },
        select: { id: true, slug: true, name: true },
      })
    : [];

  await prisma.listingTag.deleteMany({ where: { listingId } });
  if (tags.length) {
    await prisma.listingTag.createMany({
      data: tags.map((tag) => ({ listingId, tagId: tag.id })),
      skipDuplicates: true,
    });
  }

  const category = await prisma.category.findUnique({
    where: { slug: values.category },
    select: { name: true },
  });

  const countryCode = "ET";
  const regionSlug = values.regionSlug || null;
  const citySlug = values.citySlug || null;

  const searchText = buildListingSearchText({
    title: values.title,
    description: values.description,
    category: values.category,
    categoryLabel: category?.name ?? null,
    location: values.location,
    countryCode,
    countryName: countryCode ? countryName(countryCode) : null,
    quantity: values.quantity,
    moq: values.moq || null,
    certifications: values.certifications || null,
    incoterms: values.incoterms || null,
    originCountry: values.originCountry || null,
    technicalSpecs: values.technicalSpecs || null,
    customFields: values.customFields,
    tags: tags.flatMap((tag) => [tag.slug, tag.name]),
    // Anonymous listings must not be findable by the owner's company name.
    companyName: values.anonymous ? null : user.companyName ?? null,
  });

  await prisma.listing.update({
    where: { id: listingId },
    data: { countryCode, regionSlug, citySlug, searchText },
  });
}

function revalidateListings(_userId: string, listingId?: string) {
  revalidatePath("/[locale]/dashboard", "page");
  revalidatePath("/[locale]/dashboard/listings", "page");
  if (listingId) {
    revalidatePath("/[locale]/dashboard/listings/[id]", "page");
    // Visibility (anonymous/normal) and edits change public pages too.
    revalidatePath("/[locale]/products", "page");
    revalidatePath("/[locale]/products/[id]", "page");
    revalidatePath("/[locale]/profile/[userId]", "page");
    revalidatePath("/[locale]", "page");
  }
}

/** Dashboard path, used for redirects after writes. */
function dashboardPath(suffix = "") {
  return `/dashboard${suffix}`;
}

export async function createListing(
  _prevState: ListingFormState,
  formData: FormData
): Promise<ListingFormState> {
  const callId = newCallId();
  const startedAt = new Date().toISOString();
  const startedMs = Date.now();
  console.log("[createListing] start", {
    callId,
    startedAt,
    formDataKeys: Array.from(formData.keys()),
  });
  console.log("[createListing] incoming", {
    callId,
    startedAt,
    data: readFormData(formData),
  });

  const parsed = parseListingForm(formData);

  if (!parsed.success) {
    console.warn("[createListing] validation failed", {
      callId,
      issues: parsed.error.issues.map((issue) => ({
        path: issue.path,
        message: issue.message,
      })),
    });
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      fieldErrors: listingIssuesToFieldErrors(parsed.error),
    };
  }

  console.log("[createListing] validation passed", {
    callId,
    type: parsed.data.type,
    title: parsed.data.title,
  });

  const user = await getCurrentUser();
  console.log("[createListing] session", {
    callId,
    hasUser: Boolean(user),
    userId: user?.id ?? null,
  });
  if (!user) {
    return {
      status: "error",
      message: "Your session expired. Please sign in again.",
      redirectTo: "/log-in",
    };
  }

  const payload = listingPayload(parsed.data);
  const requireApproval = await getRequireListingApproval();
  const status = initialListingStatus(requireApproval);
  const renewalDays = await getListingRenewalDays();
  const saveData = {
    ...payload,
    userId: user.id,
    // Admin-controlled: when approval is required the listing waits for
    // review; otherwise it is auto-approved and goes live immediately.
    status,
    // Platform renewal period (per-tier override will plug in later).
    expiresAt: addDays(new Date(), renewalDays),
  };
  console.log("[createListing] saving", {
    callId,
    fields: Object.keys(saveData),
    data: saveData,
  });

  try {
    const listing = await prisma.listing.create({ data: saveData });
    console.log("[createListing] saved", {
      callId,
      listingId: listing.id,
      elapsedMs: Date.now() - startedMs,
    });

    await syncListingExtras(listing.id, parsed.data, { companyName: user.companyName });

    await prisma.listingStatusHistory.create({
      data: {
        listingId: listing.id,
        fromStatus: null,
        toStatus: status,
        changedById: user.id,
      },
    });

    // Everyone following this company hears about the listing right away.
    if (status === "active") {
      await notifyFollowersOfListing(listing.id);
    }

    revalidateListings(user.id, listing.id);

    return {
      status: "success",
      message:
        status === "pending"
          ? "Listing submitted for review."
          : "Listing is live.",
      redirectTo: dashboardPath("/listings"),
    };
  } catch (error) {
    console.error("[createListing] failed", {
      callId,
      startedAt,
      failedAt: new Date().toISOString(),
      elapsedMs: Date.now() - startedMs,
      error: describeError(error),
      userId: user.id,
      fields: Object.keys(saveData),
      data: saveData,
    });
    console.error("[createListing] raw error", { callId, error });
    return {
      status: "error",
      message: "Could not save this listing. Please try again.",
    };
  }
}

export async function updateListing(
  _prevState: ListingFormState,
  formData: FormData
): Promise<ListingFormState> {
  const id = String(formData.get("id") ?? "").trim();
  if (!id) {
    return { status: "error", message: "Listing not found." };
  }

  const parsed = parseListingForm(formData);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      fieldErrors: listingIssuesToFieldErrors(parsed.error),
    };
  }

  const user = await getCurrentUser();
  if (!user) {
    return {
      status: "error",
      message: "Your session expired. Please sign in again.",
      redirectTo: "/log-in",
    };
  }

  try {
    const renewalDays = await getListingRenewalDays();
    // Scope the write to the owner so another user's listing can never be
    // updated, even if the id is tampered with.
    const result = await prisma.listing.updateMany({
      where: { id, userId: user.id },
      data: {
        ...listingPayload(parsed.data),
        // Edits publish immediately, no admin re-review. The expiry clock
        // restarts now (platform renewal period; per-tier override later).
        status: "active",
        rejectionReason: null,
        expiresAt: addDays(new Date(), renewalDays),
      },
    });
    if (!result.count) {
      return { status: "error", message: "Listing not found." };
    }
    await syncListingExtras(id, parsed.data, { companyName: user.companyName });
    revalidateListings(user.id, id);

    return {
      status: "success",
      message: "Listing updated and live.",
      redirectTo: dashboardPath(`/listings/${id}`),
    };
  } catch (error) {
    console.error("updateListing failed", error);
    return {
      status: "error",
      message: "Could not save this listing. Please try again.",
    };
  }
}

/**
 * Rebuild `searchText` after a visibility change so an anonymous listing no
 * longer matches the owner's company name, and a normal listing matches it
 * again.
 */
async function rebuildListingSearchText(listingId: string, anonymous: boolean) {
  const listing = await prisma.listing.findUnique({
    where: { id: listingId },
    include: {
      user: { select: { companyName: true } },
      tags: { include: { tag: { select: { slug: true, name: true } } } },
    },
  });
  if (!listing) return;

  const category = await prisma.category.findUnique({
    where: { slug: listing.category },
    select: { name: true },
  });

  const searchText = buildListingSearchText({
    title: listing.title,
    description: listing.description,
    category: listing.category,
    categoryLabel: category?.name ?? null,
    location: listing.location,
    countryCode: listing.countryCode,
    countryName: listing.countryCode ? countryName(listing.countryCode) : null,
    quantity: listing.quantity,
    moq: listing.moq,
    certifications: listing.certifications,
    incoterms: listing.incoterms,
    originCountry: listing.originCountry,
    technicalSpecs: listing.technicalSpecs,
    tags: listing.tags.flatMap(({ tag }) => [tag.slug, tag.name]),
    companyName: anonymous ? null : listing.user?.companyName ?? null,
  });

  await prisma.listing.update({
    where: { id: listingId },
    data: { searchText },
  });
}

/**
 * Switch an existing listing between the normal company profile and anonymous
 * mode. Scoped to the owner; does not touch status, expiry or followers.
 */
export async function setListingAnonymous(
  id: string,
  anonymous: boolean
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");

  const result = await prisma.listing.updateMany({
    where: { id, userId: user.id },
    data: { anonymous },
  });
  if (!result.count) throw new Error("Listing not found");

  await rebuildListingSearchText(id, anonymous);
  revalidateListings(user.id, id);
}

export async function deleteListing(id: string): Promise<void> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");

  const result = await prisma.listing.deleteMany({
    where: { id, userId: user.id },
  });
  if (!result.count) throw new Error("Listing not found");

  revalidateListings(user.id, id);
}

export async function closeListing(id: string): Promise<void> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");

  const result = await prisma.listing.updateMany({
    where: { id, userId: user.id },
    data: { status: "closed" },
  });
  if (!result.count) throw new Error("Listing not found");

  revalidateListings(user.id, id);
}

export async function markListingSold(id: string): Promise<void> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");

  const listing = await prisma.listing.findFirst({
    where: { id, userId: user.id },
    select: { id: true, status: true },
  });
  if (!listing) throw new Error("Listing not found");
  if (listing.status === "sold") return;

  const result = await prisma.listing.updateMany({
    where: { id, userId: user.id, status: { not: "sold" } },
    data: { status: "sold" },
  });
  if (!result.count) throw new Error("Listing not found");

  await prisma.listingStatusHistory.create({
    data: {
      listingId: id,
      fromStatus: listing.status,
      toStatus: "sold",
      reason: "marked sold by owner",
      changedById: user.id,
    },
  });

  revalidateListings(user.id, id);
}

export async function reopenListing(id: string): Promise<void> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");

  const listing = await prisma.listing.findFirst({
    where: { id, userId: user.id },
    select: { id: true, status: true },
  });
  if (!listing) throw new Error("Listing not found");
  if (listing.status !== "sold" && listing.status !== "hidden" && listing.status !== "closed") {
    throw new Error("Only sold, hidden, or closed listings can be reopened");
  }

  const [requireApproval, renewalDays] = await Promise.all([
    getRequireListingApproval(),
    getListingRenewalDays(),
  ]);
  const status = initialListingStatus(requireApproval);

  const result = await prisma.listing.updateMany({
    where: { id, userId: user.id },
    data: {
      status,
      rejectionReason: null,
      expiresAt: addDays(new Date(), renewalDays),
      reminderSentAt: null,
      expiryNoticeSentAt: null,
    },
  });
  if (!result.count) throw new Error("Listing not found");

  await prisma.listingStatusHistory.create({
    data: {
      listingId: id,
      fromStatus: listing.status,
      toStatus: status,
      reason: "reopened by owner",
      changedById: user.id,
    },
  });

  if (status === "active") {
    await notifyFollowersOfListing(id);
  }

  revalidateListings(user.id, id);
}

export async function renewListing(id: string): Promise<void> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");

  const listing = await prisma.listing.findFirst({
    where: { id, userId: user.id },
    select: { id: true, status: true, expiresAt: true },
  });
  if (!listing) throw new Error("Listing not found");

  const effective = effectiveStatus(listing);
  const expiring = isExpiringSoon(listing);
  if (effective !== "expired" && !expiring) {
    throw new Error("Only expired or expiring listings can be renewed");
  }

  const [requireApproval, renewalDays] = await Promise.all([
    getRequireListingApproval(),
    getListingRenewalDays(),
  ]);
  const status = initialListingStatus(requireApproval);

  const result = await prisma.listing.updateMany({
    where: { id, userId: user.id },
    data: {
      status,
      rejectionReason: null,
      // Platform renewal period (per-tier override will plug in later).
      expiresAt: addDays(new Date(), renewalDays),
      reminderSentAt: null,
      expiryNoticeSentAt: null,
    },
  });
  if (!result.count) throw new Error("Listing not found");

  await prisma.listingStatusHistory.create({
    data: {
      listingId: id,
      fromStatus: listing.status,
      toStatus: status,
      reason: "renewed",
      changedById: user.id,
    },
  });

  if (status === "active") {
    await notifyFollowersOfListing(id);
  }

  revalidateListings(user.id, id);
}
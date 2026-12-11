import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { newFollowerEmail, newReviewEmail } from "@/lib/email-templates";
import { getSiteUrl } from "@/lib/site-url";

/**
 * In-app notifications + the email copy that goes with them.
 * Every helper here is best-effort: a notification failure must never break
 * the action that triggered it, so errors are swallowed and logged.
 */

export type NotificationType = "follow" | "listing" | "review" | "inquiry" | "system";

export type NotifyInput = {
  userId: string;
  type: NotificationType;
  title: string;
  body?: string;
  href?: string | null;
};

/** Writes one in-app notification row. */
export async function notifyUser(input: NotifyInput) {
  try {
    await prisma.notification.create({
      data: {
        userId: input.userId,
        type: input.type,
        title: input.title,
        body: input.body ?? "",
        href: input.href ?? null,
      },
    });
  } catch (error) {
    console.error("[notifications] write failed", error);
  }
}

/** Tells a merchant someone started following them. */
export async function notifyNewFollower(input: {
  merchantId: string;
  followerId: string;
}) {
  const [merchant, follower] = await Promise.all([
    prisma.user.findUnique({
      where: { id: input.merchantId },
      select: { id: true, email: true, name: true, companyName: true },
    }),
    prisma.user.findUnique({
      where: { id: input.followerId },
      select: { name: true, companyName: true },
    }),
  ]);
  if (!merchant) return;

  const followerName = follower?.companyName || follower?.name || "A buyer";

  await notifyUser({
    userId: merchant.id,
    type: "follow",
    title: `${followerName} is now following you`,
    body: "They will be notified whenever you publish a new listing.",
    href: "/dashboard",
  });

  if (merchant.email) {
    await sendEmail({
      to: merchant.email,
      subject: `${followerName} followed your company`,
      html: newFollowerEmail({
        merchantName: merchant.companyName || merchant.name,
        followerName,
        followerUrl: `${getSiteUrl()}/profile/${input.followerId}`,
      }),
    });
  }
}

/** Tells a merchant a buyer left or updated a rating. */
export async function notifyNewReview(input: {
  merchantId: string;
  authorId: string;
  authorName: string;
  rating: number;
  comment: string;
}) {
  const merchant = await prisma.user.findUnique({
    where: { id: input.merchantId },
    select: { id: true, email: true, name: true, companyName: true },
  });
  if (!merchant) return;

  await notifyUser({
    userId: merchant.id,
    type: "review",
    title: `New ${input.rating}-star review from ${input.authorName}`,
    body: input.comment.slice(0, 160),
    href: `/profile/${input.merchantId}`,
  });

  if (merchant.email) {
    await sendEmail({
      to: merchant.email,
      subject: `New ${input.rating}-star review from ${input.authorName}`,
      html: newReviewEmail({
        merchantName: merchant.companyName || merchant.name,
        rating: input.rating,
        comment: input.comment,
        authorName: input.authorName,
        profileUrl: `${getSiteUrl()}/profile/${input.merchantId}`,
      }),
    });
  }
}

/**
 * Fans a freshly published listing out to everyone following that merchant.
 * Called from the listing create/approve paths; safe to call with any listing.
 */
export async function notifyFollowersOfListing(listingId: string) {
  try {
    const listing = await prisma.listing.findUnique({
      where: { id: listingId },
      select: {
        id: true,
        title: true,
        userId: true,
        status: true,
        // Anonymous listings must never be attributed to the company in a
        // follower notification ("X published a new listing").
        anonymous: true,
        user: { select: { name: true, companyName: true } },
      },
    });
    if (!listing || listing.status !== "active") return;
    if (listing.anonymous) return;

    const sellerId = listing.userId;
    if (!sellerId) return;

    const followers = await prisma.follow.findMany({
      where: { merchantId: sellerId, notify: true },
      select: { followerId: true },
      take: 500,
    });
    if (!followers.length) return;

    const sellerName = listing.user?.companyName || listing.user?.name || "A company you follow";
    const href = `/products/${listing.id}`;

    await prisma.notification.createMany({
      data: followers.map((follow) => ({
        userId: follow.followerId,
        type: "listing",
        title: `${sellerName} published a new listing`,
        body: listing.title,
        href,
      })),
    });
  } catch (error) {
    console.error("[notifications] follower fan-out failed", error);
  }
}

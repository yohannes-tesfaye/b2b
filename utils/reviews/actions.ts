"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { notifyNewReview } from "@/lib/notifications";
import { merchantReviewSchema, type MerchantReviewInput } from "@/lib/validation/social";

export type ReviewResult = {
  status: "success" | "error";
  message: string;
  rating?: number;
};

/**
 * Create or update the signed-in buyer's rating for a company.
 * One review per buyer per merchant; re-submitting edits it in place.
 */
export async function submitMerchantReview(
  input: MerchantReviewInput
): Promise<ReviewResult> {
  const parsed = merchantReviewSchema.safeParse(input);
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "reviews.invalid",
    };
  }

  const user = await getCurrentUser();
  if (!user) {
    return { status: "error", message: "reviews.signIn" };
  }

  const { merchantId, rating, comment } = parsed.data;
  if (user.id === merchantId) {
    return { status: "error", message: "reviews.self" };
  }

  try {
    const merchant = await prisma.user.findUnique({
      where: { id: merchantId },
      select: { id: true },
    });
    if (!merchant) {
      return { status: "error", message: "reviews.notFound" };
    }

    await prisma.merchantReview.upsert({
      where: { merchantId_authorId: { merchantId, authorId: user.id } },
      create: { merchantId, authorId: user.id, rating, comment: comment ?? "" },
      update: { rating, comment: comment ?? "" },
    });

    await notifyNewReview({
      merchantId,
      authorId: user.id,
      authorName: user.companyName || user.name || "A buyer",
      rating,
      comment: comment ?? "",
    });

    revalidatePath("/[locale]/profile/[userId]", "page");
    return { status: "success", message: "reviews.saved", rating };
  } catch (error) {
    console.error("[reviews] submit failed", error);
    return { status: "error", message: "reviews.failed" };
  }
}

/** Average rating + count + star distribution for a merchant. */
export async function getMerchantRating(merchantId: string) {
  const [aggregate, grouped, mine] = await Promise.all([
    prisma.merchantReview.aggregate({
      where: { merchantId },
      _avg: { rating: true },
      _count: { _all: true },
    }),
    prisma.merchantReview.groupBy({
      by: ["rating"],
      where: { merchantId },
      _count: { _all: true },
    }),
    getCurrentUser().then((user) =>
      user
        ? prisma.merchantReview.findUnique({
            where: { merchantId_authorId: { merchantId, authorId: user.id } },
            select: { rating: true, comment: true },
          })
        : null
    ),
  ]);

  const distribution = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: grouped.find((row) => row.rating === star)?._count._all ?? 0,
  }));

  return {
    average: aggregate._avg.rating ?? 0,
    count: aggregate._count._all,
    distribution,
    mine: mine ?? null,
  };
}

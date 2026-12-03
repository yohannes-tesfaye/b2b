"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { notifyNewFollower } from "@/lib/notifications";

export type FollowResult = {
  status: "success" | "error";
  following: boolean;
  message?: string;
};

/** Follow / unfollow a company. Requires a signed-in account. */
export async function toggleFollowMerchant(
  merchantId: string
): Promise<FollowResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { status: "error", following: false, message: "follow.signIn" };
  }
  if (user.id === merchantId) {
    return { status: "error", following: false, message: "follow.self" };
  }

  try {
    const existing = await prisma.follow.findUnique({
      where: {
        followerId_merchantId: { followerId: user.id, merchantId },
      },
      select: { id: true },
    });

    if (existing) {
      await prisma.follow.delete({ where: { id: existing.id } });
      revalidatePath("/[locale]/profile/[userId]", "page");
      return { status: "success", following: false };
    }

    await prisma.follow.create({
      data: { followerId: user.id, merchantId },
    });

    // Notify the merchant once per follow, not once per page view.
    await notifyNewFollower({ merchantId, followerId: user.id });

    revalidatePath("/[locale]/profile/[userId]", "page");
    return { status: "success", following: true };
  } catch (error) {
    console.error("[follow] toggle failed", error);
    return { status: "error", following: false, message: "follow.failed" };
  }
}

/** Current viewer's follow state for one company. */
export async function getFollowState(merchantId: string) {
  const user = await getCurrentUser();
  if (!user) {
    return { isFollowing: false, followerCount: 0, isSignedIn: false };
  }

  const [follow, followerCount] = await Promise.all([
    prisma.follow.findUnique({
      where: { followerId_merchantId: { followerId: user.id, merchantId } },
      select: { id: true },
    }),
    prisma.follow.count({ where: { merchantId } }),
  ]);

  return { isFollowing: Boolean(follow), followerCount, isSignedIn: true };
}

/** Marks every unread notification for the viewer as read. */
export async function markNotificationsRead(): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;

  await prisma.notification.updateMany({
    where: { userId: user.id, readAt: null },
    data: { readAt: new Date() },
  });
  revalidatePath("/[locale]/notifications", "page");
  revalidatePath("/[locale]", "layout");
}

export async function markNotificationRead(id: string): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;

  await prisma.notification.updateMany({
    where: { id, userId: user.id },
    data: { readAt: new Date() },
  });
  revalidatePath("/[locale]/notifications", "page");
}

/** Unread badge count for the header bell. Returns 0 for guests. */
export async function getUnreadNotificationCount(): Promise<number> {
  const user = await getCurrentUser();
  if (!user) return 0;

  try {
    return await prisma.notification.count({
      where: { userId: user.id, readAt: null },
    });
  } catch {
    return 0;
  }
}

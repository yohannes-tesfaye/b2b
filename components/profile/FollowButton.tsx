"use client";

import { useState, useTransition } from "react";
import { BellRing, BellPlus, Loader2, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/hooks/use-router";
import { toggleFollowMerchant } from "@/utils/social/actions";

/**
 * Follow / unfollow a company. Followers get an in-app notification (and an
 * email, once Resend is configured) every time the company publishes.
 */
export function FollowButton({
  merchantId,
  merchantName,
  initialFollowing,
  initialFollowerCount,
  isOwner,
  isSignedIn,
  className,
}: {
  merchantId: string;
  merchantName: string;
  initialFollowing: boolean;
  initialFollowerCount: number;
  isOwner: boolean;
  isSignedIn: boolean;
  className?: string;
}) {
  const t = useTranslations("follow");
  const router = useRouter();
  const [following, setFollowing] = useState(initialFollowing);
  const [count, setCount] = useState(initialFollowerCount);
  const [isPending, startTransition] = useTransition();

  if (isOwner) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground",
          className
        )}
      >
        <Users className="size-3.5" strokeWidth={1.75} />
        {t("followers", { count })}
      </span>
    );
  }

  const handleClick = () => {
    if (!isSignedIn) {
      toast.message(t("signIn"));
      router.push("/log-in");
      return;
    }

    startTransition(async () => {
      const result = await toggleFollowMerchant(merchantId);
      if (result.status === "error") {
        toast.error(t((result.message ?? "failed") as "failed"));
        return;
      }
      setFollowing(result.following);
      setCount((value) => Math.max(0, value + (result.following ? 1 : -1)));
      toast.success(
        result.following
          ? t("followed", { name: merchantName })
          : t("unfollowed", { name: merchantName })
      );
    });
  };

  return (
    <Button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      variant={following ? "outline" : "default"}
      className={cn("h-10 rounded-full px-4 text-sm font-semibold", className)}
      aria-pressed={following}
      title={following ? t("following") : t("follow")}
    >
      {isPending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : following ? (
        <BellRing className="size-4" strokeWidth={1.75} />
      ) : (
        <BellPlus className="size-4" strokeWidth={1.75} />
      )}
      {following ? t("following") : t("follow")}
      <span className="ml-1 hidden text-xs font-normal opacity-70 sm:inline">
        {count}
      </span>
    </Button>
  );
}

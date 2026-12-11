"use client";

import { useEffect, useRef, useTransition } from "react";
import { Link } from "@/i18n/navigation";
import { useRouter } from "@/hooks/use-router";
import {
  MessageCircle,
  Share2,
  ShieldCheck,
  MapPin,
  Building2,
  Globe2,
  CalendarDays,
  Users,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RatingStars } from "@/components/shared/RatingStars";
import { FollowButton } from "@/components/profile/FollowButton";
import { initialsFrom } from "@/lib/profile";
import { countryName } from "@/lib/countries";
import { startChatWithSeller } from "@/utils/inquiries/actions";

interface PublicProfileHeaderProps {
  user: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
    role: string | null;
    companyName: string | null;
    phone: string | null;
    website: string | null;
    country: string | null;
    industry: string | null;
    companySize: string | null;
    bio: string | null;
    verified: boolean;
    createdAt: Date | string;
  };
  isOwner: boolean;
  activeCount: number;
  totalCount: number;
  /** Social + trust data, all optional so the header degrades gracefully. */
  rating?: { average: number; count: number };
  follow?: {
    isFollowing: boolean;
    followerCount: number;
    isSignedIn: boolean;
  };
}

export function PublicProfileHeader({
  user,
  isOwner,
  activeCount,
  totalCount,
  rating,
  follow,
}: PublicProfileHeaderProps) {
  const [isStartingChat, startChatTransition] = useTransition();
  const router = useRouter();
  const t = useTranslations("publicProfile");
  const autoStarted = useRef(false);

  const handleMessage = () => {
    startChatTransition(async () => {
      try {
        const result = await startChatWithSeller(user.id);
        if (result.error) {
          toast.error(result.error);
          return;
        }
        if (result.redirectTo) {
          router.replace(result.redirectTo);
        }
      } catch {
        toast.error("Could not open the chat. Please try again.");
      }
    });
  };

  // Coming back from sign-in with `?chat=1` opens the conversation right away.
  useEffect(() => {
    if (isOwner || autoStarted.current) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("chat") !== "1") return;
    autoStarted.current = true;
    params.delete("chat");
    const query = params.toString();
    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`
    );
    handleMessage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOwner]);

  const memberSince = user.createdAt
    ? new Intl.DateTimeFormat(undefined, { year: "numeric", month: "long" }).format(
        new Date(user.createdAt)
      )
    : null;

  const roles = (user.role ?? "")
    .split(",")
    .map((r) => r.trim())
    .filter(Boolean);

  const companyName = user.companyName?.trim() || "";
  const displayName = companyName || user.name?.trim() || "Unnamed";
  // The person behind the company is secondary on a B2B profile.
  const contactPerson = companyName ? user.name?.trim() || null : null;

  const secondary = [contactPerson, ...roles]
    .filter(Boolean)
    .map((value) => (value as string).replace(/-/g, " "))
    .join(" · ");

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: displayName, url });
      } catch {
        // user cancelled
      }
    } else {
      try {
        await navigator.clipboard.writeText(url);
        toast.success(t("header.copied"));
      } catch {
        // ignore
      }
    }
  };

  const ratingCount = rating?.count ?? 0;
  const averageRating = rating?.average ?? 0;

  return (
    <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
      {/* Cover */}
      <div className="relative h-20 overflow-hidden bg-gradient-to-br from-[#1f5c46] via-[#2a6e55] to-[#3d7d63] sm:h-28">
        <div className="absolute -right-10 -top-16 size-52 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -left-10 -bottom-16 size-40 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute inset-0 bg-[radial-gradient(120%_120%_at_85%_0%,rgba(224,177,92,0.25),transparent_55%)]" />
      </div>

      <div className="px-4 pb-5 sm:px-6 sm:pb-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          {/* Identity */}
          <div className="flex min-w-0 items-end gap-3 sm:gap-4">
            <Avatar className="-mt-10 size-20 shrink-0 ring-4 ring-card sm:-mt-14 sm:size-24">
              {user.image ? (
                <AvatarImage src={user.image} alt={displayName} />
              ) : null}
              <AvatarFallback className="text-xl font-bold sm:text-2xl">
                {initialsFrom(user.name || user.companyName || user.email)}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1 pb-0.5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h1 className="max-w-full truncate text-xl font-bold tracking-tight sm:text-2xl">
                  {displayName}
                </h1>
                {user.verified ? (
                  <Badge
                    variant="secondary"
                    className="gap-1 bg-blue-500/10 text-blue-600 dark:text-blue-400"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {t("header.verified")}
                  </Badge>
                ) : null}
              </div>

              {secondary ? (
                <p className="mt-0.5 truncate text-sm capitalize text-muted-foreground">
                  {secondary}
                </p>
              ) : null}

              <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                {ratingCount > 0 ? (
                  <>
                    <RatingStars value={averageRating} size="xs" />
                    <span className="font-semibold text-foreground">
                      {averageRating.toFixed(1)}
                    </span>
                    <span>{t("header.reviewCount", { count: ratingCount })}</span>
                  </>
                ) : (
                  <span>{t("header.noRating")}</span>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 lg:shrink-0 lg:pt-1">
            {isOwner ? (
              <Button
                className="h-10 flex-1 rounded-full px-5 sm:flex-none"
                render={<Link href="/dashboard/profile" />}
                nativeButton={false}
              >
                {t("header.editProfile")}
              </Button>
            ) : (
              <>
                <Button
                  className="h-10 flex-1 rounded-full px-4 sm:flex-none"
                  onClick={handleMessage}
                  disabled={isStartingChat}
                >
                  <MessageCircle className="h-4 w-4" />
                  {isStartingChat ? t("header.openingChat") : t("header.message")}
                </Button>
                {follow ? (
                  <FollowButton
                    merchantId={user.id}
                    merchantName={displayName}
                    initialFollowing={follow.isFollowing}
                    initialFollowerCount={follow.followerCount}
                    isOwner={isOwner}
                    isSignedIn={follow.isSignedIn}
                    className="flex-1 sm:flex-none"
                  />
                ) : null}
              </>
            )}
            <Button
              variant="outline"
              onClick={handleShare}
              aria-label={t("header.share")}
              className="h-10 shrink-0 rounded-full px-3 sm:px-4"
            >
              <Share2 className="h-4 w-4" />
              <span className="hidden sm:inline">{t("header.share")}</span>
            </Button>
          </div>
        </div>

        {/* Bio */}
        {user.bio ? (
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
            {user.bio}
          </p>
        ) : null}

        {/* Quick facts */}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
          {user.country ? (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {countryName(user.country)}
            </span>
          ) : null}
          {user.industry ? (
            <span className="inline-flex items-center gap-1 capitalize">
              <Building2 className="h-3.5 w-3.5" />
              {user.industry.replace(/-/g, " ")}
            </span>
          ) : null}
          {user.companySize ? (
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              {t("header.companySize", { size: user.companySize })}
            </span>
          ) : null}
          {user.website ? (
            <a
              href={user.website.startsWith("http") ? user.website : `https://${user.website}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-primary hover:underline"
            >
              <Globe2 className="h-3.5 w-3.5" />
              {user.website.replace(/^https?:\/\//, "")}
            </a>
          ) : null}
          {memberSince ? (
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5" />
              {t("header.memberSince", { date: memberSince })}
            </span>
          ) : null}
        </div>

        {/* Stats */}
        <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-4">
          <Stat value={totalCount} label={t("header.listings")} />
          <Stat value={activeCount} label={t("header.active")} />
          <Stat value={follow?.followerCount ?? 0} label={t("header.followers")} />
          <Stat
            value={ratingCount > 0 ? averageRating.toFixed(1) : "—"}
            label={t("header.rating")}
          />
        </div>
      </div>
    </section>
  );
}

function Stat({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="bg-card px-3 py-2.5 text-center sm:text-left">
      <p className="text-base font-bold leading-none tabular-nums sm:text-lg">{value}</p>
      <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground sm:text-[11px]">
        {label}
      </p>
    </div>
  );
}

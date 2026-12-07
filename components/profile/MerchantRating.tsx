"use client";

import { useState, useTransition } from "react";
import { Loader2, Star } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/hooks/use-router";
import { submitMerchantReview } from "@/utils/reviews/actions";

export type RatingSummary = {
  average: number;
  count: number;
  distribution: Array<{ star: number; count: number }>;
  mine: { rating: number; comment: string } | null;
};

/**
 * Merchant rating summary plus the "rate this company" control.
 * Buyers can write one review each; re-submitting updates it.
 */
export function MerchantRating({
  merchantId,
  summary,
  isOwner,
  isSignedIn,
}: {
  merchantId: string;
  summary: RatingSummary;
  isOwner: boolean;
  isSignedIn: boolean;
}) {
  const t = useTranslations("reviews");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(summary.mine?.rating ?? 0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState(summary.mine?.comment ?? "");
  const [isPending, startTransition] = useTransition();

  const canReview = !isOwner;
  const shown = hover || rating;

  const submit = () => {
    if (!isSignedIn) {
      toast.message(t("signIn"));
      router.push("/log-in");
      return;
    }
    if (rating < 1) {
      toast.error(t("pickStars"));
      return;
    }

    startTransition(async () => {
      const result = await submitMerchantReview({ merchantId, rating, comment });
      if (result.status === "error") {
        toast.error(t((result.message ?? "failed") as "failed"));
        return;
      }
      toast.success(t("saved"));
      setOpen(false);
      router.refresh();
    });
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
        {/* Average */}
        <div className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-1">
          <p className="text-3xl font-bold leading-none text-foreground">
            {summary.count ? summary.average.toFixed(1) : "—"}
          </p>
          <div className="flex flex-col gap-1">
            <span className="inline-flex items-center gap-0.5" aria-hidden>
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={cn(
                    "size-3.5",
                    star <= Math.round(summary.average)
                      ? "fill-warm text-warm"
                      : "text-muted-foreground/40"
                  )}
                  strokeWidth={1.75}
                />
              ))}
            </span>
            <p className="text-xs text-muted-foreground">
              {t("count", { count: summary.count })}
            </p>
          </div>
        </div>

        {/* Distribution */}
        <div className="flex-1 space-y-1">
          {summary.distribution.map((row) => {
            const percent = summary.count
              ? Math.round((row.count / summary.count) * 100)
              : 0;
            return (
              <div key={row.star} className="flex items-center gap-2">
                <span className="w-3 text-[11px] text-muted-foreground">
                  {row.star}
                </span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-warm"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <span className="w-6 text-right text-[11px] tabular-nums text-muted-foreground">
                  {row.count}
                </span>
              </div>
            );
          })}
        </div>

        {canReview ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setOpen((value) => !value)}
            className="h-9 shrink-0 rounded-full px-4 text-xs font-semibold"
          >
            <Star className="size-3.5" strokeWidth={1.75} />
            {summary.mine ? t("edit") : t("rate")}
          </Button>
        ) : null}
      </div>

      {open && canReview ? (
        <div className="mt-4 border-t border-border pt-4">
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHover(star)}
                onMouseLeave={() => setHover(0)}
                aria-label={t("starLabel", { count: star })}
                aria-pressed={rating === star}
                className="rounded p-0.5 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-ring"
              >
                <Star
                  className={cn(
                    "size-6",
                    star <= shown
                      ? "fill-warm text-warm"
                      : "text-muted-foreground/40"
                  )}
                  strokeWidth={1.75}
                />
              </button>
            ))}
          </div>

          <textarea
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            rows={3}
            maxLength={1000}
            placeholder={t("commentPlaceholder")}
            className="mt-3 w-full resize-y rounded-lg border border-border bg-background px-3 py-2 text-sm leading-relaxed outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground/25 focus:ring-2 focus:ring-ring/15"
          />

          <div className="mt-3 flex gap-2">
            <Button
              type="button"
              onClick={submit}
              disabled={isPending || rating < 1}
              className="h-10 rounded-full px-5 text-sm font-semibold"
            >
              {isPending ? <Loader2 className="size-4 animate-spin" /> : null}
              {t("submit")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setOpen(false)}
              className="h-10 rounded-full px-4 text-sm"
            >
              {t("cancel")}
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  );
}

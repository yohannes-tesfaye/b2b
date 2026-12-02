import { getTranslations } from "next-intl/server";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { RatingStars } from "@/components/shared/RatingStars";
import { initialsFrom } from "@/lib/profile";

export type ReviewItem = {
  id: string;
  rating: number;
  comment: string;
  createdAt: Date;
  author: {
    name: string | null;
    companyName: string | null;
    image: string | null;
  };
};

/**
 * Written reviews for a company. Server-rendered so it costs no client JS;
 * the interactive parts live in MerchantRating.
 */
export async function ReviewList({
  reviews,
  average,
}: {
  reviews: ReviewItem[];
  average: number;
}) {
  const t = await getTranslations("reviews");

  if (!reviews.length) {
    return (
      <section className="rounded-2xl border border-dashed border-border bg-card/50 p-6 text-center">
        <p className="text-sm font-semibold text-foreground">{t("empty")}</p>
        <p className="mt-1 text-xs text-muted-foreground">{t("emptyHint")}</p>
      </section>
    );
  }

  return (
    <section className="space-y-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="type-subheading">{t("title")}</h2>
        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <RatingStars value={average} size="xs" />
          {t("average", { value: average.toFixed(1) })}
        </span>
      </div>

      <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        {reviews.map((review) => (
          <li key={review.id} className="flex gap-3 p-4 sm:p-5">
            <Avatar className="size-9 shrink-0">
              {review.author.image ? (
                <AvatarImage
                  src={review.author.image}
                  alt={review.author.name ?? ""}
                />
              ) : null}
              <AvatarFallback className="text-xs font-semibold">
                {initialsFrom(review.author.companyName || review.author.name || "?")}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <p className="text-sm font-semibold text-foreground">
                  {review.author.companyName || review.author.name || t("anonymous")}
                </p>
                <RatingStars
                  value={review.rating}
                  size="xs"
                  label={t("starsOutOf", { count: review.rating })}
                />
                <span className="text-[11px] text-muted-foreground">
                  {new Intl.DateTimeFormat(undefined, {
                    year: "numeric",
                    month: "short",
                  }).format(new Date(review.createdAt))}
                </span>
              </div>
              {review.comment ? (
                <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-wrap text-muted-foreground">
                  {review.comment}
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

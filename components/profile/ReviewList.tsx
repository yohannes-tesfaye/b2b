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
 * the interactive parts live in MerchantRating, which also owns the card and
 * the empty state.
 */
export async function ReviewList({ reviews }: { reviews: ReviewItem[] }) {
  const t = await getTranslations("reviews");

  if (!reviews.length) return null;

  return (
    <ul className="flex flex-col gap-4">
      {reviews.map((review) => (
        <li key={review.id} className="flex gap-3">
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
  );
}

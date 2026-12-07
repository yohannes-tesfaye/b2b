import { Star } from "lucide-react";
import { cn } from "cn";

/**
 * Read-only star row. Renders five stars with the filled count for `value`
 * (rounded to the nearest half by the caller when needed).
 */
export function RatingStars({
  value,
  size = "sm",
  className,
  label,
}: {
  value: number;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
  label?: string;
}) {
  const sizes = {
    xs: "size-3",
    sm: "size-3.5",
    md: "size-4",
    lg: "size-5",
  } as const;

  const filled = Math.round(value);

  return (
    <span
      className={cn("inline-flex items-center gap-0.5", className)}
      aria-label={label ?? `${value.toFixed(1)} out of 5`}
      role="img"
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            sizes[size],
            star <= filled ? "fill-warm text-warm" : "text-muted-foreground/40"
          )}
          strokeWidth={1.75}
        />
      ))}
    </span>
  );
}

import { notFound } from "next/navigation";

/**
 * Catches every unmatched path inside a locale so the localized
 * `app/[locale]/not-found.tsx` is rendered instead of a generic 404.
 */
export default function CatchAllPage() {
  notFound();
}

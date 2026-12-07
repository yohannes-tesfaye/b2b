/**
 * Maps path segments from the old dashboard URLs onto the current tree.
 *
 * The dashboard used to live at `/{userId}/dashboard/...`; it is now a single
 * session-scoped tree at `/dashboard/...`. Old moderation pages that used to
 * sit under `/dashboard/*` (or `/{userId}/dashboard/*`) now live under
 * `/admin/*`. Unknown paths fall back to the dashboard overview so a stale
 * bookmark can never loop between redirect routes.
 */
export function legacyDashboardHref(segments: string[]): string {
  const [first, ...rest] = segments;
  const tail = rest.length ? `/${rest.join("/")}` : "";

  if (!first) return "/dashboard";

  // Old singular favorites route.
  if (first === "favorite") return `/dashboard/favorites${tail}`;

  // Moderation moved out of the dashboard into `/admin`.
  if (first === "created") return "/admin/listings";
  if (first === "listing") return `/admin/listings${tail}`;
  if (first === "user") return `/admin/users${tail}`;

  // Sections that kept their name in the new dashboard.
  if (["listings", "messages", "profile", "favorites"].includes(first)) {
    return `/dashboard/${first}${tail}`;
  }

  return "/dashboard";
}

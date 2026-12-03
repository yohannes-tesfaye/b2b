import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { legacyDashboardHref } from "@/lib/dashboard-redirects";

/**
 * Backwards-compatible redirects for dashboard URLs that predate the current
 * tree (listings moved to `/dashboard/listings`, moderation moved to
 * `/admin/*`).
 */
export default async function LegacyDashboardRedirect({
  params,
}: {
  params: Promise<{ oldDashboardPath?: string[] }>;
}) {
  const { oldDashboardPath = [] } = await params;

  redirect({
    href: legacyDashboardHref(oldDashboardPath),
    locale: await getLocale(),
  });
}

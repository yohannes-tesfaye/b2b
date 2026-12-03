import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { legacyDashboardHref } from "@/lib/dashboard-redirects";

/**
 * Old `/{userId}/dashboard/...` bookmarks still resolve to the shared,
 * session-scoped dashboard. The id in the URL is ignored because every
 * dashboard query reads the signed-in user from the session, so there is no
 * way to reach another account's data through a legacy link.
 */
export default async function LegacyUserDashboardRedirect({
  params,
}: {
  params: Promise<{ userId: string; oldDashboardPath?: string[] }>;
}) {
  const { oldDashboardPath = [] } = await params;

  redirect({
    href: legacyDashboardHref(oldDashboardPath),
    locale: await getLocale(),
  });
}

import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { getCurrentUser } from "@/lib/current-user";

/**
 * Ensures someone is signed in before rendering the shared dashboard. Every
 * role gets the same dashboard; admin-only pages call `requireAdmin()`.
 */
export async function requireUser() {
  const user = await getCurrentUser();

  if (!user) {
    return redirect({
      href: "/log-in?next=%2Fdashboard",
      locale: await getLocale(),
    });
  }

  return user;
}

/**
 * Ensures the signed-in user has an admin or superadmin role.
 *
 * TODO(dev): role check temporarily disabled so any signed-in user can reach
 * `/admin` and its routes during development. Before shipping, uncomment the
 * gate below and restore:
 *   import { adminRoles } from "@/lib/permissions";
 *   import { parseRoles } from "@/lib/profile";
 */
export async function requireAdmin() {
  const user = await getCurrentUser();

  if (!user) {
    return redirect({ href: "/log-in", locale: await getLocale() });
  }

  // const roles = parseRoles(user.role);
  // if (!roles.some((role) => adminRoles.includes(role))) {
  //   return redirect({ href: "/dashboard", locale: await getLocale() });
  // }

  return user;
}

import { getCurrentUser } from "@/lib/current-user";
import { adminRoles } from "@/lib/permissions";
import { parseRoles } from "@/lib/profile";

/**
 * Single place for the "is this request from an admin?" check used by server
 * actions and route handlers.
 *
 * NOTE: `requireAdmin()` in `lib/dashboard-access.ts` is development-open so
 * any signed-in user can browse `/admin`. Actions stay gated regardless — flip
 * `ALLOW_ANY_SIGNED_IN_USER` below to true only while demoing locally.
 */
const ALLOW_ANY_SIGNED_IN_USER = false;

export async function requireAdminUser() {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");

  if (ALLOW_ANY_SIGNED_IN_USER) return user;

  const roles = parseRoles(user.role);
  if (!roles.some((role) => adminRoles.includes(role))) {
    throw new Error("Forbidden");
  }

  return user;
}

/** Non-throwing variant for route handlers that must return a status code. */
export async function isAdminUser() {
  try {
    await requireAdminUser();
    return true;
  } catch {
    return false;
  }
}

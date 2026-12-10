/** User tier is a label only for now: no payment, no perks, no limits. */
export const USER_TIERS = ["free", "silver", "gold", "platinum", "diamond"] as const;
export type UserTier = (typeof USER_TIERS)[number];
export const DEFAULT_USER_TIER: UserTier = "free";

export const USER_TIER_LABELS: Record<UserTier, string> = {
  free: "Free",
  silver: "Silver",
  gold: "Gold",
  platinum: "Platinum",
  diamond: "Diamond",
};

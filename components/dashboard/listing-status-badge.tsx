"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { effectiveStatus } from "@/lib/listings";
import type { ListingStatus } from "@/types/listing";

const VARIANT: Record<ListingStatus, "default" | "secondary" | "destructive" | "outline"> = {
  pending: "secondary",
  active: "default",
  rejected: "destructive",
  expired: "outline",
  closed: "outline",
  sold: "secondary",
  hidden: "outline",
};

export function ListingStatusBadge({
  status,
  expiresAt,
}: {
  status: string;
  expiresAt: Date | string | null;
}) {
  const t = useTranslations("listingLifecycle.status");
  const effective = effectiveStatus({ status, expiresAt });
  const label = t.has(effective) ? t(effective) : effective;

  return <Badge variant={VARIANT[effective] ?? "outline"}>{label}</Badge>;
}

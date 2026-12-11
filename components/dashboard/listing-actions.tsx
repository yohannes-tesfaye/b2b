"use client";

import { useTransition } from "react";
import { Building2, EyeOff } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useRouter } from "@/hooks/use-router";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { effectiveStatus, isExpiringSoon } from "@/lib/listings";
import {
  closeListing,
  markListingSold,
  renewListing,
  reopenListing,
  setListingAnonymous,
} from "@/utils/listings/actions";

type Props = {
  id: string;
  title: string;
  status: string;
  expiresAt: Date | string | null;
  durationDays: number;
  anonymous: boolean;
  basePath: string;
};

export function ListingActions({
  id,
  title: _title,
  status,
  expiresAt,
  anonymous,
  basePath,
}: Props) {
  const router = useRouter();
  const t = useTranslations("listingLifecycle");
  const [isPending, startTransition] = useTransition();
  const effective = effectiveStatus({ status, expiresAt });
  const expiring = isExpiringSoon({ status, expiresAt });
  const canRenew = effective === "expired" || expiring;
  const canMarkSold = effective === "active" || effective === "expired";
  const canReopen = effective === "sold" || effective === "hidden" || effective === "closed";

  const run = (action: () => Promise<void>, successMessage: string, errorMessage: string) => {
    startTransition(async () => {
      try {
        await action();
        toast.success(successMessage);
      } catch {
        toast.error(errorMessage);
      }
      router.refresh();
    });
  };

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
      <Button
        render={<Link href={`${basePath}/${id}/edit`} />}
        variant="outline"
        nativeButton={false}
        className="w-full sm:w-auto"
      >
        {t("actions.edit")}
      </Button>
      <Button
        variant="outline"
        disabled={isPending}
        onClick={() => {
          const next = !anonymous;
          if (
            !window.confirm(
              next
                ? `${t("confirm.anonymousTitle")}\n\n${t("confirm.anonymousDesc")}`
                : `${t("confirm.companyTitle")}\n\n${t("confirm.companyDesc")}`
            )
          ) {
            return;
          }
          run(
            () => setListingAnonymous(id, next),
            next ? t("toast.anonymous") : t("toast.company"),
            t("toast.failedVisibility")
          );
        }}
        className="w-full sm:w-auto"
      >
        {anonymous ? <Building2 /> : <EyeOff />}
        {anonymous
          ? t("actions.showCompanyProfile")
          : t("actions.postAnonymously")}
      </Button>
      {canRenew ? (
        <Button disabled={isPending} onClick={() => run(() => renewListing(id), t("toast.renewed"), t("toast.failedRenew"))} className="w-full sm:w-auto">
          {t("actions.renew")}
        </Button>
      ) : null}
      {canMarkSold ? (
        <Button variant="outline" disabled={isPending} onClick={() => run(() => markListingSold(id), t("toast.sold"), t("toast.failedSold"))} className="w-full sm:w-auto">
          {t("actions.markSold")}
        </Button>
      ) : null}
      {canReopen ? (
        <Button variant="outline" disabled={isPending} onClick={() => run(() => reopenListing(id), t("toast.reopened"), t("toast.failedReopen"))} className="w-full sm:w-auto">
          {t("actions.reopen")}
        </Button>
      ) : null}
      {effective !== "closed" && effective !== "sold" && effective !== "hidden" ? (
        <Button variant="outline" disabled={isPending} onClick={() => {
          if (!window.confirm(`${t("actions.close")}?`)) return;
          run(() => closeListing(id), t("toast.closed"), t("toast.failedClose"));
        }} className="w-full sm:w-auto">
          {t("actions.close")}
        </Button>
      ) : null}
    </div>
  );
}

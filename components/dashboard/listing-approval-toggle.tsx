"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { setRequireListingApproval } from "@/utils/listings/approval-settings-actions";

export function ListingApprovalToggle({
  initialEnabled,
}: {
  initialEnabled: boolean;
}) {
  const t = useTranslations("adminApproval");
  const [enabled, setEnabled] = useState(initialEnabled);
  const [isPending, startTransition] = useTransition();

  const handleChange = (checked: boolean) => {
    const previous = enabled;
    setEnabled(checked);

    startTransition(async () => {
      try {
        await setRequireListingApproval({ requireApproval: checked });
        toast.success(checked ? t("on") : t("off"));
      } catch {
        setEnabled(previous);
        toast.error(t("error"));
      }
    });
  };

  return (
    <div
      id="listing-approval"
      className="flex scroll-mt-20 items-start justify-between gap-4 rounded-lg border bg-card p-4"
    >
      <div className="space-y-1">
        <p
          id="require-listing-approval-label"
          className="text-sm font-medium"
        >
          {t("label")}
        </p>
        <p className="text-xs text-muted-foreground">{t("help")}</p>
      </div>
      <Switch
        aria-labelledby="require-listing-approval-label"
        checked={enabled}
        disabled={isPending}
        onCheckedChange={handleChange}
      />
    </div>
  );
}

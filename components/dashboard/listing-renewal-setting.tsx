"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { setListingRenewalDays } from "@/utils/listings/approval-settings-actions";

export function ListingRenewalSetting({
  initialDays,
  label,
  help,
  saveLabel,
  savedMessage,
  errorMessage,
}: {
  initialDays: number;
  label: string;
  help: string;
  saveLabel: string;
  savedMessage: string;
  errorMessage: string;
}) {
  const [days, setDays] = useState(String(initialDays));
  const [isPending, startTransition] = useTransition();

  const onSave = () => {
    const value = Number(days);
    if (!Number.isFinite(value) || value < 1 || value > 365) {
      toast.error(errorMessage);
      return;
    }
    startTransition(async () => {
      try {
        await setListingRenewalDays({ days: Math.floor(value) });
        toast.success(savedMessage);
      } catch {
        toast.error(errorMessage);
      }
    });
  };

  return (
    <div className="flex scroll-mt-20 flex-col gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{help}</p>
      </div>
      <div className="flex items-center gap-2">
        <Input
          type="number"
          min={1}
          max={365}
          value={days}
          onChange={(e) => setDays(e.target.value)}
          className="w-28"
          aria-label={label}
        />
        <Button type="button" variant="outline" disabled={isPending} onClick={onSave}>
          {saveLabel}
        </Button>
      </div>
    </div>
  );
}

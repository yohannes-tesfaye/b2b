"use client";

import { createContext, useContext, useState, useTransition } from "react";
import type { ReactNode } from "react";
import { Archive, Check, EyeOff, RotateCcw, Trash2, X, Clock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  ApproveListingDialog,
  CloseListingDialog,
  DeleteListingDialog,
  RejectListingDialog,
  type ListingTarget,
} from "@/components/dashboard/admin-listing-dialogs";
import { effectiveStatus } from "@/lib/listings";
import { adminExpireListing, adminHideListing, adminRestoreListing } from "@/utils/listings/admin-actions";
import { useRouter } from "@/hooks/use-router";
import { useTranslations } from "next-intl";

type Action = "approve" | "reject" | "close" | "delete";

export type AdminListingActionData = {
  id: string;
  title: string;
  status: string;
  expiresAt: Date | string | null;
};

type ListingCtx = {
  listing: AdminListingActionData;
  open: (action: Action) => void;
};

const Ctx = createContext<ListingCtx | null>(null);

export function AdminListingActionsProvider({
  listing,
  children,
}: {
  listing: AdminListingActionData;
  children: ReactNode;
}) {
  const [action, setAction] = useState<Action | null>(null);
  const target: ListingTarget[] = [{ id: listing.id, title: listing.title }];

  return (
    <Ctx.Provider value={{ listing, open: setAction }}>
      {children}
      <ApproveListingDialog open={action === "approve"} onOpenChange={(open) => !open && setAction(null)} listings={target} />
      <RejectListingDialog open={action === "reject"} onOpenChange={(open) => !open && setAction(null)} listings={target} />
      <CloseListingDialog open={action === "close"} onOpenChange={(open) => !open && setAction(null)} listings={target} />
      <DeleteListingDialog open={action === "delete"} onOpenChange={(open) => !open && setAction(null)} listings={target} />
    </Ctx.Provider>
  );
}

export function AdminListingActionButtons({ className }: { className?: string }) {
  const ctx = useContext(Ctx);
  const router = useRouter();
  const t = useTranslations("listingLifecycle.adminActions");
  const [isPending, startTransition] = useTransition();
  if (!ctx) return null;
  const listing = ctx.listing;
  const effective = effectiveStatus(listing);
  const canApprove = listing.status === "pending";
  const canReject = listing.status !== "rejected" && effective !== "closed" && effective !== "hidden";
  const canExpire = effective === "active" || listing.status === "pending";
  const canRestore = effective === "expired" || effective === "hidden" || effective === "sold" || effective === "closed";
  const canHide = effective !== "hidden";

  const run = (fn: () => Promise<void>, ok: string, err: string) => {
    startTransition(async () => {
      try { await fn(); toast.success(ok); router.refresh(); }
      catch { toast.error(err); }
    });
  };

  return (
    <div className={className ?? "flex flex-wrap items-center gap-2"}>
      <Button size="sm" onClick={() => ctx.open("approve")} disabled={!canApprove || isPending}>
        <Check />Approve
      </Button>
      <Button size="sm" variant="outline" onClick={() => ctx.open("reject")} disabled={!canReject || isPending}>
        <X />Reject
      </Button>
      {canExpire ? (
        <Button size="sm" variant="outline" disabled={isPending} onClick={() => run(() => adminExpireListing(listing.id), t("expired"), t("failedExpire"))}>
          <Clock />{t("expire")}
        </Button>
      ) : null}
      {canRestore ? (
        <Button size="sm" variant="outline" disabled={isPending} onClick={() => run(() => adminRestoreListing(listing.id), t("restored"), t("failedRestore"))}>
          <RotateCcw />{t("restore")}
        </Button>
      ) : null}
      {canHide ? (
        <Button size="sm" variant="outline" disabled={isPending} onClick={() => run(() => adminHideListing(listing.id), t("hidden"), t("failedHide"))}>
          <EyeOff />{t("hide")}
        </Button>
      ) : null}
      <Button size="sm" variant="outline" onClick={() => ctx.open("close")} disabled={effective === "closed" || isPending}>
        <Archive />Close
      </Button>
      <Button size="sm" variant="destructive" onClick={() => ctx.open("delete")} disabled={isPending}>
        <Trash2 />Delete
      </Button>
    </div>
  );
}

export function AdminListingActions({ listing, className }: { listing: AdminListingActionData; className?: string }) {
  return (
    <AdminListingActionsProvider listing={listing}>
      <AdminListingActionButtons className={className} />
    </AdminListingActionsProvider>
  );
}

"use client";

import { useState, useTransition } from "react";
import { usePathname } from "next/navigation";
import { useRouter } from "@/hooks/use-router";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Eye,
  MoreHorizontal,
  Pencil,
  RefreshCcw,
  Trash2,
  XCircle,
  BadgeCheck,
  RotateCcw,
  EyeOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { ListingStatusBadge } from "@/components/dashboard/listing-status-badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogPopup,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  categoryLabel,
  daysLeft,
  effectiveStatus,
  formatListingDate,
  isExpiringSoon,
  typeLabel,
} from "@/lib/listings";
import {
  closeListing,
  deleteListing,
  markListingSold,
  renewListing,
  reopenListing,
} from "@/utils/listings/actions";
import type { ListingRow } from "@/types/listing";

type SortKey = "title" | "type" | "category" | "status" | "posted" | "daysLeft";
type SortDir = "asc" | "desc";
type ConfirmKind = "close" | "delete" | "renew" | "sold" | "reopen";

type Props = {
  listings: ListingRow[];
  status: string;
  type: string;
  basePath: string;
};

type ConfirmAction = {
  kind: ConfirmKind;
  listing: ListingRow;
} | null;

export function ListingsTable({ listings, status, type, basePath }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("listingLifecycle");
  const [isPending, startTransition] = useTransition();
  const [confirm, setConfirm] = useState<ConfirmAction>(null);

  const tabs = [
    { value: "all", label: t("tabs.all") },
    { value: "active", label: t("tabs.active") },
    { value: "expiring", label: t("tabs.expiring") },
    { value: "expired", label: t("tabs.expired") },
    { value: "sold", label: t("tabs.sold") },
    { value: "hidden", label: t("tabs.hidden") },
    { value: "pending", label: t("tabs.pending") },
    { value: "rejected", label: t("tabs.rejected") },
    { value: "closed", label: t("tabs.closed") },
  ];

  const update = (patch: { status?: string; type?: string }) => {
    const nextStatus = patch.status ?? status;
    const nextType = patch.type ?? type;
    const params = new URLSearchParams();
    if (nextStatus !== "all") params.set("status", nextStatus);
    if (nextType !== "all") params.set("type", nextType);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  };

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

  const handleConfirm = () => {
    if (!confirm) return;
    const { kind, listing } = confirm;
    setConfirm(null);

    if (kind === "close") run(() => closeListing(listing.id), t("toast.closed"), t("toast.failedClose"));
    else if (kind === "delete") run(() => deleteListing(listing.id), t("toast.deleted"), t("toast.failedDelete"));
    else if (kind === "renew") run(() => renewListing(listing.id), t("toast.renewed"), t("toast.failedRenew"));
    else if (kind === "sold") run(() => markListingSold(listing.id), t("toast.sold"), t("toast.failedSold"));
    else if (kind === "reopen") run(() => reopenListing(listing.id), t("toast.reopened"), t("toast.failedReopen"));
  };

  const hasFilters = status !== "all" || type !== "all";

  const confirmCopy = {
    close: { title: t("confirm.closeTitle"), description: t("confirm.closeDesc"), confirmLabel: t("confirm.closeConfirm"), tone: "danger" as const },
    delete: { title: t("confirm.deleteTitle"), description: t("confirm.deleteDesc"), confirmLabel: t("confirm.deleteConfirm"), tone: "danger" as const },
    renew: { title: t("confirm.renewTitle"), description: t("confirm.renewDesc"), confirmLabel: t("confirm.renewConfirm"), tone: "default" as const },
    sold: { title: t("confirm.soldTitle"), description: t("confirm.soldDesc"), confirmLabel: t("confirm.soldConfirm"), tone: "default" as const },
    reopen: { title: t("confirm.reopenTitle"), description: t("confirm.reopenDesc"), confirmLabel: t("confirm.reopenConfirm"), tone: "default" as const },
  };

  return (
    <Card className="min-w-0">
      <CardContent className="min-w-0 space-y-4 p-4 sm:p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <Tabs value={status} onValueChange={(value) => update({ status: String(value) })} className="min-w-0">
            <TabsList className="flex w-full justify-start overflow-x-auto sm:w-auto">
              {tabs.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value} className="px-2.5">
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className="flex gap-2">
            {(["all", "wanted", "available"] as const).map((value) => (
              <Button
                key={value}
                size="sm"
                variant={type === value ? "secondary" : "ghost"}
                onClick={() => update({ type: value })}
              >
                {value === "all" ? t("tabs.all") : value === "wanted" ? "Wanted" : "Available"}
              </Button>
            ))}
          </div>
        </div>

        {listings.length === 0 ? (
          <div className="rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground">
            {hasFilters ? "No listings match this filter." : "No listings yet."}{" "}
            {!hasFilters && (
              <Link href={`${basePath}/new`} className="text-foreground underline underline-offset-4">
                Post your first listing
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-3 md:hidden">
            {listings.map((listing) => {
              const effective = effectiveStatus(listing);
              const days = daysLeft(listing.expiresAt);
              const expiringSoon = isExpiringSoon(listing);
              const canRenew = effective === "expired" || expiringSoon;
              const canMarkSold = effective === "active" || effective === "expired";
              const canReopen = effective === "sold" || effective === "hidden" || effective === "closed";

              return (
                <div key={listing.id} className="rounded-lg border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <Link href={`${basePath}/${listing.id}`} className="block truncate font-medium hover:underline">
                        {listing.title}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {typeLabel(listing.type)} · {categoryLabel(listing.category)}
                      </p>
                    </div>
                    <RowActions
                      t={t}
                      listing={listing}
                      basePath={basePath}
                      isPending={isPending}
                      effective={effective}
                      canRenew={canRenew}
                      canMarkSold={canMarkSold}
                      canReopen={canReopen}
                      onAction={(kind) => setConfirm({ kind, listing })}
                    />
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <ListingStatusBadge status={listing.status} expiresAt={listing.expiresAt} />
                    <Badge variant="outline" className="capitalize">{typeLabel(listing.type)}</Badge>
                    {listing.anonymous ? (
                      <Badge variant="outline" className="gap-1 text-muted-foreground">
                        <EyeOff className="size-3" /> Anonymous
                      </Badge>
                    ) : null}
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div className="space-y-1">
                      <dt className="text-xs text-muted-foreground">Posted</dt>
                      <dd>{formatListingDate(listing.createdAt)}</dd>
                    </div>
                    <div className="space-y-1">
                      <dt className="text-xs text-muted-foreground">Days left</dt>
                      <dd>
                        {days === null ? "—" : days < 0 ? <span className="text-muted-foreground">Expired</span> : <span className={expiringSoon ? "font-medium text-amber-600" : undefined}>{days}d</span>}
                      </dd>
                    </div>
                  </dl>
                </div>
              );
            })}
          </div>
        )}

        {listings.length > 0 && (
          <div className="hidden min-w-0 overflow-x-auto md:block">
            <ListingsTableDesktop
              listings={listings}
              basePath={basePath}
              isPending={isPending}
              t={t}
              onAction={(kind, listing) => setConfirm({ kind, listing })}
            />
          </div>
        )}
      </CardContent>

      <AlertDialog open={!!confirm} onOpenChange={(open) => { if (!open) setConfirm(null); }}>
        <AlertDialogPopup>
          <div className="space-y-2">
            <AlertDialogTitle>{confirm ? confirmCopy[confirm.kind].title : ""}</AlertDialogTitle>
            <AlertDialogDescription>{confirm ? confirmCopy[confirm.kind].description : ""}</AlertDialogDescription>
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <AlertDialogCancel>{t("confirm.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              className={confirm?.kind === "delete" || confirm?.kind === "close" ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : ""}
              disabled={isPending}
              onClick={handleConfirm}
            >
              {confirm ? confirmCopy[confirm.kind].confirmLabel : "Confirm"}
            </AlertDialogAction>
          </div>
        </AlertDialogPopup>
      </AlertDialog>
    </Card>
  );
}

function ListingsTableDesktop({
  listings,
  basePath,
  isPending,
  t,
  onAction,
}: {
  listings: ListingRow[];
  basePath: string;
  isPending: boolean;
  t: ReturnType<typeof useTranslations>;
  onAction: (kind: ConfirmKind, listing: ListingRow) => void;
}) {
  const [sortKey, setSortKey] = useState<SortKey>("posted");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir(key === "posted" ? "desc" : "asc"); }
  };

  const sorted = [...listings].sort((a, b) => {
    const dir = sortDir === "asc" ? 1 : -1;
    const av = sortValue(a, sortKey);
    const bv = sortValue(b, sortKey);
    if (typeof av === "string" && typeof bv === "string") return dir * av.localeCompare(bv);
    return dir * ((av as number) - (bv as number));
  });

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <SortableHead label="Title" active={sortKey === "title"} dir={sortDir} onClick={() => toggleSort("title")} />
          <SortableHead label="Type" active={sortKey === "type"} dir={sortDir} onClick={() => toggleSort("type")} />
          <SortableHead label="Category" active={sortKey === "category"} dir={sortDir} onClick={() => toggleSort("category")} />
          <SortableHead label="Status" active={sortKey === "status"} dir={sortDir} onClick={() => toggleSort("status")} />
          <SortableHead label="Posted" active={sortKey === "posted"} dir={sortDir} onClick={() => toggleSort("posted")} />
          <SortableHead label="Days left" active={sortKey === "daysLeft"} dir={sortDir} onClick={() => toggleSort("daysLeft")} />
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.map((listing) => {
          const effective = effectiveStatus(listing);
          const days = daysLeft(listing.expiresAt);
          const expiringSoon = isExpiringSoon(listing);
          const canRenew = effective === "expired" || expiringSoon;
          const canMarkSold = effective === "active" || effective === "expired";
          const canReopen = effective === "sold" || effective === "hidden" || effective === "closed";
          return (
            <TableRow key={listing.id}>
              <TableCell className="max-w-[280px] font-medium">
                <Link href={`${basePath}/${listing.id}`} className="block truncate hover:underline">{listing.title}</Link>
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="outline" className="capitalize">{typeLabel(listing.type)}</Badge>
                  {listing.anonymous ? (
                    <Badge variant="outline" className="gap-1 text-muted-foreground">
                      <EyeOff className="size-3" /> Anonymous
                    </Badge>
                  ) : null}
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">{categoryLabel(listing.category)}</TableCell>
              <TableCell>
                <ListingStatusBadge status={listing.status} expiresAt={listing.expiresAt} />
              </TableCell>
              <TableCell className="text-muted-foreground">{formatListingDate(listing.createdAt)}</TableCell>
              <TableCell>
                {days === null ? <span className="text-muted-foreground">—</span> : days < 0 ? <span className="text-muted-foreground">Expired</span> : <span className={expiringSoon ? "font-medium text-amber-600" : "text-muted-foreground"}>{days}d</span>}
              </TableCell>
              <TableCell className="text-right">
                <RowActions
                  t={t}
                  listing={listing}
                  basePath={basePath}
                  isPending={isPending}
                  effective={effective}
                  canRenew={canRenew}
                  canMarkSold={canMarkSold}
                  canReopen={canReopen}
                  onAction={(kind) => onAction(kind, listing)}
                />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

function RowActions({
  t,
  listing,
  basePath,
  isPending,
  effective,
  canRenew,
  canMarkSold,
  canReopen,
  onAction,
}: {
  t: ReturnType<typeof useTranslations>;
  listing: ListingRow;
  basePath: string;
  isPending: boolean;
  effective: string;
  canRenew: boolean;
  canMarkSold: boolean;
  canReopen: boolean;
  onAction: (kind: ConfirmKind) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="Listing actions" disabled={isPending} />}>
        <MoreHorizontal />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem render={<Link href={`${basePath}/${listing.id}`} />}>
          <Eye />
          {t("actions.view")}
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href={`${basePath}/${listing.id}/edit`} />}>
          <Pencil />
          {t("actions.edit")}
        </DropdownMenuItem>
        {canRenew ? (
          <DropdownMenuItem onClick={() => onAction("renew")}>
            <RefreshCcw />
            {t("actions.renew")}
          </DropdownMenuItem>
        ) : null}
        {canMarkSold ? (
          <DropdownMenuItem onClick={() => onAction("sold")}>
            <BadgeCheck />
            {t("actions.markSold")}
          </DropdownMenuItem>
        ) : null}
        {canReopen ? (
          <DropdownMenuItem onClick={() => onAction("reopen")}>
            <RotateCcw />
            {t("actions.reopen")}
          </DropdownMenuItem>
        ) : null}
        {effective !== "closed" && effective !== "sold" && effective !== "hidden" ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={() => onAction("close")}>
              <XCircle />
              {t("actions.close")}
            </DropdownMenuItem>
          </>
        ) : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={() => onAction("delete")}>
          <Trash2 />
          {t("actions.delete")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function sortValue(listing: ListingRow, key: SortKey): string | number {
  switch (key) {
    case "title":
      return listing.title.toLowerCase();
    case "type":
      return typeLabel(listing.type).toLowerCase();
    case "category":
      return categoryLabel(listing.category).toLowerCase();
    case "status":
      return effectiveStatus(listing);
    case "posted":
      return new Date(listing.createdAt).getTime();
    case "daysLeft":
      return daysLeft(listing.expiresAt) ?? Number.NEGATIVE_INFINITY;
  }
}

function SortableHead({ label, active, dir, onClick }: { label: string; active: boolean; dir: SortDir; onClick: () => void }) {
  const Icon = !active ? ArrowUpDown : dir === "asc" ? ArrowUp : ArrowDown;
  return (
    <TableHead>
      <button type="button" onClick={onClick} className="inline-flex items-center gap-1 hover:text-foreground">
        {label}
        <Icon className={`size-3.5 ${active ? "text-foreground" : "text-muted-foreground/60"}`} />
      </button>
    </TableHead>
  );
}

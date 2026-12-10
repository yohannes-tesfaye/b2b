import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { isEmailConfigured } from "@/lib/email";
import { notifyUser } from "@/lib/notifications";
import { getSiteUrl } from "@/lib/site-url";
import { LISTING_EXPIRY_REMINDER_DAYS } from "@/lib/config/listing-lifecycle";

export const dynamic = "force-dynamic";

function unauthorized(message: string) {
  return NextResponse.json({ error: message }, { status: 401 });
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    // If CRON_SECRET is missing locally, reject with 401.
    return unauthorized("CRON_SECRET is not configured");
  }

  const auth = request.headers.get("authorization");
  if (auth !== `Bearer ${secret}`) {
    return unauthorized("Unauthorized");
  }

  const now = new Date();
  const reminderCutoff = new Date(now.getTime() + LISTING_EXPIRY_REMINDER_DAYS * 24 * 60 * 60 * 1000);
  const emailConfigured = isEmailConfigured();
  if (!emailConfigured) {
    console.warn("[cron/listing-expiry] RESEND_API_KEY missing; reminders will be in-app only");
  }

  // 1) Expire overdue active listings.
  const overdue = await prisma.listing.findMany({
    where: { status: "active", expiresAt: { lte: now } },
    select: { id: true, userId: true, title: true, status: true },
    take: 500,
  });

  let expired = 0;
  for (const listing of overdue) {
    try {
      await prisma.$transaction(async (tx) => {
        const updated = await tx.listing.updateMany({
          where: { id: listing.id, status: "active", expiresAt: { lte: now } },
          data: { status: "expired", expiryNoticeSentAt: now },
        });
        if (!updated.count) return;
        await tx.listingStatusHistory.create({
          data: {
            listingId: listing.id,
            fromStatus: "active",
            toStatus: "expired",
            reason: "expired by cron",
          },
        });
        expired += 1;
      });

      await notifyUser({
        userId: listing.userId,
        type: "listing",
        title: "Your listing has expired",
        body: `"${listing.title}" is no longer public. Renew it from your dashboard.`,
        href: "/dashboard/listings?status=expired",
      });

      if (emailConfigured) {
        const owner = await prisma.user.findUnique({ where: { id: listing.userId }, select: { email: true, name: true } });
        if (owner?.email) {
          await sendEmail({
            to: owner.email,
            subject: "Your listing has expired",
            html: `<p>Hi ${owner.name ?? ""},</p><p>Your listing <strong>${escapeHtml(listing.title)}</strong> has expired and is no longer public.</p><p><a href="${getSiteUrl()}/dashboard/listings?status=expired">Renew your listing</a></p>`,
          });
        }
      }
    } catch (error) {
      console.error("[cron/listing-expiry] expire failed", { id: listing.id, error });
    }
  }

  // 2) Remind about listings expiring soon (active, not yet reminded, expires within window).
  const soon = await prisma.listing.findMany({
    where: {
      status: "active",
      expiresAt: { gt: now, lte: reminderCutoff },
      reminderSentAt: null,
    },
    select: { id: true, userId: true, title: true, expiresAt: true },
    take: 500,
  });

  let reminded = 0;
  for (const listing of soon) {
    try {
      const updated = await prisma.listing.updateMany({
        where: { id: listing.id, status: "active", reminderSentAt: null },
        data: { reminderSentAt: now },
      });
      if (!updated.count) continue;
      reminded += 1;

      await notifyUser({
        userId: listing.userId,
        type: "listing",
        title: "Your listing is expiring soon",
        body: `"${listing.title}" will expire soon. Renew it to keep it live.`,
        href: "/dashboard/listings?status=expiring",
      });

      if (emailConfigured) {
        const owner = await prisma.user.findUnique({ where: { id: listing.userId }, select: { email: true, name: true } });
        if (owner?.email) {
          await sendEmail({
            to: owner.email,
            subject: "Your listing is expiring soon",
            html: `<p>Hi ${owner.name ?? ""},</p><p>Your listing <strong>${escapeHtml(listing.title)}</strong> is expiring soon.</p><p><a href="${getSiteUrl()}/dashboard/listings?status=expiring">Renew your listing</a></p>`,
          });
        }
      }
    } catch (error) {
      console.error("[cron/listing-expiry] remind failed", { id: listing.id, error });
    }
  }

  return NextResponse.json({ ok: true, expired, reminded, emailConfigured, at: now.toISOString() });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

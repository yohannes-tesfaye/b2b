"use server";

import { newsletterSchema } from "@/lib/validation/social";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { newsletterWelcomeEmail } from "@/lib/email-templates";
import { getSiteUrl } from "@/lib/site-url";

export type NewsletterResult = {
  status: "success" | "error";
  message: string;
};

/**
 * Adds an email to the newsletter list. Idempotent: subscribing twice keeps
 * one row and re-activates an address that previously unsubscribed.
 */
export async function subscribeToNewsletter(
  input: { email: string; source?: string; locale?: string }
): Promise<NewsletterResult> {
  const parsed = newsletterSchema.safeParse(input);
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Enter a valid email address.",
    };
  }

  const email = parsed.data.email.toLowerCase();
  const source = parsed.data.source ?? "footer";
  const locale = parsed.data.locale ?? "en";

  try {
    const existing = await prisma.newsletterSubscriber.findUnique({
      where: { email },
      select: { id: true, status: true },
    });

    if (existing) {
      if (existing.status !== "subscribed") {
        await prisma.newsletterSubscriber.update({
          where: { id: existing.id },
          data: { status: "subscribed", source, locale, confirmedAt: new Date() },
        });
      }
      return { status: "success", message: "newsletter.alreadySubscribed" };
    }

    const created = await prisma.newsletterSubscriber.create({
      data: { email, source, locale, status: "subscribed", confirmedAt: new Date() },
      select: { id: true },
    });

    // Welcome mail is fire-and-forget: the list entry already exists.
    await sendEmail({
      to: email,
      subject: "You're on the Ethio Trade newsletter",
      html: newsletterWelcomeEmail({
        unsubscribeUrl: `${getSiteUrl()}/newsletter/unsubscribe?token=${created.id}`,
      }),
    });

    return { status: "success", message: "newsletter.subscribed" };
  } catch (error) {
    console.error("[newsletter] subscribe failed", error);
    return { status: "error", message: "newsletter.failed" };
  }
}

/** Marks an address as unsubscribed (used by the footer manage link). */
export async function unsubscribeFromNewsletter(id: string) {
  try {
    await prisma.newsletterSubscriber.updateMany({
      where: { id },
      data: { status: "unsubscribed" },
    });
    return { status: "success" as const };
  } catch (error) {
    console.error("[newsletter] unsubscribe failed", error);
    return { status: "error" as const };
  }
}

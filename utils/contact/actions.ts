"use server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { sendEmail, supportInbox } from "@/lib/email";
import {
  contactAcknowledgementEmail,
  contactQuestionEmail,
} from "@/lib/email-templates";
import { contactQuestionSchema } from "@/lib/validation/social";
import { getSiteUrl } from "@/lib/site-url";
import type { ContactFormState } from "@/lib/contact-form";

/**
 * Saves a question to the contact inbox and emails support.
 * Delivery is best-effort: the row is the source of truth, so a missing
 * Resend key never loses a message.
 */
export async function submitContactQuestion(
  _prev: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  const values = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    subject: String(formData.get("subject") ?? ""),
    body: String(formData.get("body") ?? ""),
  };

  const parsed = contactQuestionSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "");
      if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    return {
      status: "error",
      message: "contact.validationError",
      fieldErrors,
    };
  }

  const user = await getCurrentUser().catch(() => null);
  const data = parsed.data;

  try {
    await prisma.contactMessage.create({
      data: {
        name: data.name,
        email: data.email.toLowerCase(),
        subject: data.subject,
        body: data.body,
        userId: user?.id ?? null,
      },
    });

    await sendEmail({
      to: supportInbox(),
      replyTo: data.email,
      subject: `[Contact] ${data.subject}`,
      html: contactQuestionEmail({
        name: data.name,
        email: data.email,
        subject: data.subject,
        message: data.body,
        accountUrl: user ? `${getSiteUrl()}/dashboard/profile` : null,
      }),
    });

    await sendEmail({
      to: data.email,
      subject: `We received your question: ${data.subject}`,
      html: contactAcknowledgementEmail({
        name: data.name,
        subject: data.subject,
        message: data.body,
      }),
    });

    return { status: "success", message: "contact.success" };
  } catch (error) {
    console.error("[contact] submit failed", error);
    return { status: "error", message: "contact.failed" };
  }
}

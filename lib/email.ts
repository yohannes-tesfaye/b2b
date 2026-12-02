/**
 * Minimal email helper. Uses Resend when RESEND_API_KEY is configured,
 * otherwise logs the message in development and no-ops in production.
 * Keeps callers dependency-free; swap the transport here if needed.
 *
 * Required env for real delivery:
 *   RESEND_API_KEY   – Resend API key (placeholder until we have one)
 *   EMAIL_FROM       – verified sender, e.g. "Ethio Trade <hello@ethiotrade.com>"
 *   EMAIL_REPLY_TO   – optional reply-to (defaults to SUPPORT_INBOX)
 */
export type SendEmailInput = {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
};

/** True when a Resend key is present, i.e. mail actually leaves the app. */
export function isEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY);
}

function defaultFrom() {
  return process.env.EMAIL_FROM ?? "Ethio Trade <noreply@ethiotrade.com>";
}

/** Support inbox that receives contact-form questions and replies. */
export function supportInbox() {
  return process.env.SUPPORT_INBOX ?? process.env.EMAIL_REPLY_TO ?? "support@ethiotrade.com";
}

/**
 * Sends one email. Never throws: delivery problems must not break a form
 * submission. Returns `true` when Resend accepted the message.
 */
export async function sendEmail({
  to,
  subject,
  html,
  replyTo,
}: SendEmailInput): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = defaultFrom();
  const reply = replyTo ?? process.env.EMAIL_REPLY_TO;

  if (!apiKey) {
    // Placeholder mode: nothing leaves the server, but the payload is visible.
    if (process.env.NODE_ENV !== "production") {
      console.log(
        `[email:dev] to=${Array.isArray(to) ? to.join(",") : to} from=${from} subject=${subject}\n${html}`
      );
    }
    return false;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to,
        subject,
        html,
        ...(reply ? { reply_to: reply } : {}),
      }),
    });
    if (!res.ok) {
      console.error(`[email] failed ${res.status}: ${await res.text()}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error("[email] send failed", error);
    return false;
  }
}

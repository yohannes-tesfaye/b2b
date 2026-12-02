/**
 * Branded, minimal HTML email templates for inquiry notifications.
 * Keep markup table-friendly and inline-styled so it renders in most clients.
 */

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function wrap(
  title: string,
  body: string,
  footerHtml = `You received this because someone messaged you on Ethio Trade.
              <br />Reply directly in the thread — do not reply to this email.`
) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1a1a1a;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.08);">
          <tr>
            <td style="padding:24px 28px;background:#0f172a;color:#ffffff;">
              <p style="margin:0;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;opacity:0.7;">Ethio Trade</p>
              <h1 style="margin:6px 0 0;font-size:20px;font-weight:600;">${escapeHtml(title)}</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 28px;font-size:15px;line-height:1.6;">
              ${body}
            </td>
          </tr>
          <tr>
            <td style="padding:16px 28px;border-top:1px solid #eee;font-size:12px;color:#6b7280;">
              ${footerHtml}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function newInquiryEmail(input: {
  recipientName: string | null;
  listingTitle: string;
  message: string;
  threadUrl: string;
}) {
  const name = input.recipientName ? escapeHtml(input.recipientName) : "there";
  const title = escapeHtml(input.listingTitle);
  const message = escapeHtml(input.message).replace(/\n/g, "<br />");
  const url = escapeHtml(input.threadUrl);
  const body = `
    <p style="margin:0 0 12px;">Hi ${name},</p>
    <p style="margin:0 0 12px;">You have a new inquiry about <strong>${title}</strong>.</p>
    <blockquote style="margin:12px 0;padding:12px 16px;border-left:3px solid #2563eb;background:#f8fafc;color:#374151;border-radius:6px;">
      ${message}
    </blockquote>
    <p style="margin:16px 0 0;">
      <a href="${url}" style="display:inline-block;padding:10px 18px;background:#2563eb;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:500;">Reply in thread</a>
    </p>
    <p style="margin:12px 0 0;font-size:13px;color:#6b7280;">Or open: <a href="${url}" style="color:#2563eb;">${url}</a></p>`;
  return wrap(`New inquiry: ${input.listingTitle}`, body);
}

export function newReplyEmail(input: {
  recipientName: string | null;
  listingTitle: string;
  message: string;
  threadUrl: string;
}) {
  const name = input.recipientName ? escapeHtml(input.recipientName) : "there";
  const title = escapeHtml(input.listingTitle);
  const message = escapeHtml(input.message).replace(/\n/g, "<br />");
  const url = escapeHtml(input.threadUrl);
  const body = `
    <p style="margin:0 0 12px;">Hi ${name},</p>
    <p style="margin:0 0 12px;">You have a new reply about <strong>${title}</strong>.</p>
    <blockquote style="margin:12px 0;padding:12px 16px;border-left:3px solid #2563eb;background:#f8fafc;color:#374151;border-radius:6px;">
      ${message}
    </blockquote>
    <p style="margin:16px 0 0;">
      <a href="${url}" style="display:inline-block;padding:10px 18px;background:#2563eb;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:500;">View conversation</a>
    </p>`;
  return wrap(`New reply: ${input.listingTitle}`, body);
}

const QUOTE_STYLE =
  "margin:12px 0;padding:12px 16px;border-left:3px solid #2563eb;background:#f8fafc;color:#374151;border-radius:6px;";

const BUTTON_STYLE =
  "display:inline-block;padding:10px 18px;background:#2563eb;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:500;";

/** Support inbox copy for a question submitted through the contact form. */
export function contactQuestionEmail(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
  accountUrl: string | null;
}) {
  const message = escapeHtml(input.message).replace(/\n/g, "<br />");
  const email = escapeHtml(input.email);
  const body = `
    <p style="margin:0 0 12px;"><strong>${escapeHtml(input.name)}</strong> asked:</p>
    <blockquote style="${QUOTE_STYLE}">${message}</blockquote>
    <p style="margin:16px 0 0;">Reply straight to <a href="mailto:${email}">${email}</a>${
      input.accountUrl
        ? ` · <a href="${escapeHtml(input.accountUrl)}" style="color:#2563eb;">Open account</a>`
        : ""
    }</p>`;
  return wrap(
    `New question: ${input.subject}`,
    body,
    "Sent from the Ethio Trade contact form. Reply to this email to answer the sender directly."
  );
}

/** Receipt so the sender knows the question landed. */
export function contactAcknowledgementEmail(input: {
  name: string;
  subject: string;
  message: string;
}) {
  const message = escapeHtml(input.message).replace(/\n/g, "<br />");
  const body = `
    <p style="margin:0 0 12px;">Hi ${escapeHtml(input.name)},</p>
    <p style="margin:0 0 12px;">Thanks for writing to Ethio Trade. Our team replies within one business day.</p>
    <p style="margin:0 0 6px;font-weight:600;">Your message</p>
    <blockquote style="${QUOTE_STYLE}">${message}</blockquote>
    <p style="margin:16px 0 0;font-size:13px;color:#6b7280;">
      Need something urgent? Call us on +251 901 964 187.
    </p>`;
  return wrap(
    `We got your question: ${input.subject}`,
    body,
    "You are receiving this because you used the contact form on Ethio Trade."
  );
}

/** Newsletter welcome. */
export function newsletterWelcomeEmail(input: { unsubscribeUrl: string }) {
  const body = `
    <p style="margin:0 0 12px;">Welcome aboard.</p>
    <p style="margin:0 0 12px;">
      Once a month we send one short briefing: new verified suppliers, bulk-price movements
      and export-ready lots for Ethiopian buyers and sellers.
    </p>
    <p style="margin:16px 0 0;">
      <a href="${escapeHtml(input.unsubscribeUrl)}" style="${BUTTON_STYLE}">Manage preferences</a>
    </p>`;
  return wrap(
    "You're on the Ethio Trade newsletter",
    body,
    `Don't want these emails? <a href="${escapeHtml(input.unsubscribeUrl)}" style="color:#6b7280;">Unsubscribe</a>.`
  );
}

/** Sent to a merchant when a buyer starts following them. */
export function newFollowerEmail(input: {
  merchantName: string | null;
  followerName: string;
  followerUrl: string;
}) {
  const name = input.merchantName ? escapeHtml(input.merchantName) : "there";
  const body = `
    <p style="margin:0 0 12px;">Hi ${name},</p>
    <p style="margin:0 0 12px;">
      <strong>${escapeHtml(input.followerName)}</strong> just followed your company on Ethio Trade.
      They will see your new listings as soon as they go live.
    </p>
    <p style="margin:16px 0 0;">
      <a href="${escapeHtml(input.followerUrl)}" style="${BUTTON_STYLE}">View company profile</a>
    </p>`;
  return wrap(
    "You have a new follower",
    body,
    "You receive this because you sell on Ethio Trade."
  );
}

/** Sent to a merchant when a buyer rates them. */
export function newReviewEmail(input: {
  merchantName: string | null;
  rating: number;
  comment: string;
  authorName: string;
  profileUrl: string;
}) {
  const name = input.merchantName ? escapeHtml(input.merchantName) : "there";
  const stars = "★★★★★".slice(0, input.rating).padEnd(5, "☆");
  const body = `
    <p style="margin:0 0 12px;">Hi ${name},</p>
    <p style="margin:0 0 12px;">
      ${escapeHtml(input.authorName)} rated your company <strong>${input.rating}/5</strong>
      <span style="color:#f59e0b;">${stars}</span>
    </p>
    ${
      input.comment
        ? `<blockquote style="${QUOTE_STYLE}">${escapeHtml(input.comment).replace(/\n/g, "<br />")}</blockquote>`
        : ""
    }
    <p style="margin:16px 0 0;">
      <a href="${escapeHtml(input.profileUrl)}" style="${BUTTON_STYLE}">See your reviews</a>
    </p>`;
  return wrap(
    `New ${input.rating}-star review`,
    body,
    "You receive this because you sell on Ethio Trade."
  );
}

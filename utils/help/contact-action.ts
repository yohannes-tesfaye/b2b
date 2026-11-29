"use server";

import { getActionI18n } from "@/utils/i18n/action";
import { contactSchema } from "@/lib/validation/help";

export type ContactFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string>;
};

export async function submitContact(
  _prevState: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  const { t } = await getActionI18n(formData, "help");
  const translate = t as unknown as (key: string) => string;

  const parsed = contactSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    topic: String(formData.get("topic") ?? ""),
    message: String(formData.get("message") ?? ""),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (typeof field === "string" && !fieldErrors[field]) {
        fieldErrors[field] = translate(issue.message);
      }
    }
    return {
      status: "error",
      message: translate("contact.errors.formError"),
      fieldErrors,
    };
  }

  // TODO: connect email sending here (e.g. send to support@ethiotrade.com).
  // For now we log the message server-side.
  console.log("[contact] new message", {
    name: parsed.data.name,
    email: parsed.data.email,
    topic: parsed.data.topic,
    message: parsed.data.message,
    submittedAt: new Date().toISOString(),
  });

  return {
    status: "success",
    message: translate("contact.success"),
  };
}

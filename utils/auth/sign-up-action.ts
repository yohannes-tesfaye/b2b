"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getActionI18n } from "@/utils/i18n/action";
import { resolveAuthErrorMessage } from "@/utils/auth/errors";
import {
  signUpSchema,
  zodIssuesToFieldErrors,
  type FormState,
  type Translate,
} from "@/lib/validation/auth";

export async function signUp(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const { t } = await getActionI18n(formData, "auth");
  const translate = t as unknown as Translate;

  const parsed = signUpSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    terms: formData.get("terms") === "on",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: translate("validation.formError"),
      fieldErrors: zodIssuesToFieldErrors(parsed.error, translate),
    };
  }

  try {
    const signUpData = {
      name: parsed.data.name,
      email: parsed.data.email,
      password: parsed.data.password,
    };
    await auth.api.signUpEmail({
      body: signUpData,
      headers: await headers(),
    });

    return {
      status: "success",
      message: translate("signUpSuccess"),
      redirectTo: "/onboarding",
    };
  } catch (error) {
    return { status: "error", message: resolveAuthErrorMessage(error, translate) };
  }
}

/**
 * State shape for the contact form's `useActionState`.
 *
 * Kept outside `utils/contact/actions.ts` because a `"use server"` module may
 * only export async functions — exporting the initial state object from there
 * makes Next throw "A \"use server\" file can only export async functions".
 */

export type ContactFormState = {
  status: "idle" | "success" | "error";
  message: string;
  fieldErrors?: Record<string, string>;
};

export const initialContactState: ContactFormState = {
  status: "idle",
  message: "",
};

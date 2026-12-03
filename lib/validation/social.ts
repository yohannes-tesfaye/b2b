import { z } from "zod";

const emailField = z
  .string()
  .trim()
  .min(1, { message: "emailRequired" })
  .pipe(z.email({ message: "emailInvalid" }));

/** Newsletter signup — shared by the footer band and the about page card. */
export const newsletterSchema = z.object({
  email: emailField,
  source: z.string().trim().max(32).optional(),
  locale: z.string().trim().max(8).optional(),
});

/** Contact form: a question sent to the support inbox. */
export const contactQuestionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: "nameRequired" })
    .max(120, { message: "nameMax" }),
  email: emailField,
  subject: z
    .string()
    .trim()
    .min(3, { message: "subjectMin" })
    .max(160, { message: "subjectMax" }),
  body: z
    .string()
    .trim()
    .min(20, { message: "messageMin" })
    .max(4000, { message: "messageMax" }),
});

export type ContactQuestionInput = z.infer<typeof contactQuestionSchema>;

/** Merchant rating: 1-5 stars plus an optional written review. */
export const merchantReviewSchema = z.object({
  merchantId: z.string().trim().min(1),
  rating: z.coerce
    .number()
    .int()
    .min(1, { message: "invalid" })
    .max(5),
  comment: z.string().trim().max(1000).optional().default(""),
});

export type MerchantReviewInput = z.infer<typeof merchantReviewSchema>;

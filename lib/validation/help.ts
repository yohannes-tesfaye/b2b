import { z } from "zod";

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: "contact.errors.nameRequired" }),
  email: z
    .string()
    .trim()
    .min(1, { message: "contact.errors.emailRequired" })
    .pipe(z.email({ message: "contact.errors.emailInvalid" })),
  topic: z
    .string()
    .min(1, { message: "contact.errors.topicRequired" }),
  message: z
    .string()
    .trim()
    .min(20, { message: "contact.errors.messageTooShort" })
    .max(2000, { message: "contact.errors.messageTooLong" }),
});

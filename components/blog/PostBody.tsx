import { Markdown } from "./Markdown";

/**
 * Post body renderer. Kept as a named export so existing pages keep working;
 * the real work lives in `<Markdown>` / `lib/markdown.ts`, which is shared with
 * the admin editor preview.
 */
export function PostBody({ body }: { body: string }) {
  return <Markdown>{body}</Markdown>;
}

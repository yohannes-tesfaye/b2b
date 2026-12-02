# Admin Blog (markdown editor) + park Notifications & Categories

Plan of record. Approved scope: build the admin blog tab with a markdown editor
(cover image + inline images), park the Notifications and Categories surfaces,
and verify the uncommitted feature work (rating, company profile, follow
merchant, about us, newsletter, contact).

> **Status: implemented.** Verification notes and the evidence for each check
> live in [`admin-blog-editor-verification.md`](./admin-blog-editor-verification.md).
> One blocker was found during verification and fixed: the contact form's
> `"use server"` module also exported its initial-state object, which made every
> submit throw. That state now lives in `lib/contact-form.ts`.

---

## 1. Grounded facts (state before this work)

| Area | State |
| --- | --- |
| `blog_post` table | `id, slug, title, excerpt, body, coverImage?, category, authorName, authorId, tags[], featured, published, publishedAt, createdAt, updatedAt`. Already migrated in `20261201120000_add_social_content` |
| Public blog | `lib/blog.ts` (DB, falls back to `lib/config/blog-posts.ts`), `/blog`, `/blog/[slug]`, `components/blog/PostBody.tsx` |
| Markdown | Hand-rolled mini renderer: `## `, `- ` lists, `> ` quotes, `**bold**`, `[link](url)`. No images, no italics, no `###`, no code |
| `coverImage` | In schema, never read, never rendered, no upload UI anywhere |
| Admin | `/admin` (overview, users, listings). Sidebar groups in `components/dashboard/dashboard-shell.tsx` (`adminItems`) |
| Image storage | No blob store. Existing pattern = client resize → base64 data URL in the DB (listing images, avatars) |
| Notifications | Bell in `DesktopHeader` + `MobileHeader` → `components/shared/header/NotificationBell.tsx` → `/notifications`. Backed by `lib/notifications.ts`, also called by follow / review / listing actions |
| Categories | `/categories` page, links in `lib/config/navigation.ts`, `lib/config/footer.ts`, and a card on `/contact` |
| Taxonomy admin | Already parked (`admin/categories/page.tsx` → `notFound()`, impl in `page.disabled.tsx`) |

Decisions taken:

1. **Markdown engine** — extend the in-house renderer. No new dependency. One
   renderer shared by the public post page and the editor preview, so preview
   and production output cannot drift.
2. **Blog images** — new `BlogImage` table + `/api/blog-images/[id]` route.
   Post bodies keep small `/api/blog-images/<id>` references instead of
   hundreds of kilobytes of base64, and `/blog` (which selects `body`) stays
   fast.
3. **Removing Notifications / Categories** — UI-only park and fully
   reversible. Models and `lib/notifications.ts` stay (other server actions
   import them), no data migration.
4. **Config seed posts** — the runtime fallback stays, but the admin list
   shows a banner when it is serving hardcoded sample posts, so an admin is
   never confused about why "deleting everything" brings posts back.

---

## 2. Markdown core

- `lib/markdown.ts` — block tokenizer producing a typed AST:
  `heading(1..3)`, `paragraph`, `ul`, `ol`, `quote`, `code(lang)`,
  `image(src, alt)`, `hr`, `table`. Inline tokens: `**bold**`, `*italic*`,
  `` `code` ``, `[link](url)`, `![alt](url)`.
- `components/blog/Markdown.tsx` — renders that AST with the project's tokens
  (`text-muted-foreground`, `font-heading`, `border-brand/40`). Images use
  `next/image` (`unoptimized` for data URLs), rounded, captioned from `alt`.
  Internal links use the locale-aware `Link`; external links get
  `target="_blank" rel="noopener noreferrer"`.
- `components/blog/PostBody.tsx` becomes a thin wrapper over `<Markdown>`.

## 3. Image pipeline

- Prisma: `model BlogImage { id, mimeType, data Bytes, width?, height?, alt?, createdAt }`
  + migration `add_blog_images`.
- `app/api/blog-images/[id]/route.ts` — serves the bytes with
  `Cache-Control: public, max-age=31536000, immutable`.
- `utils/blog/image-actions.ts` — `uploadBlogImage(formData)`: admin gate,
  MIME allow-list (png/jpeg/webp), <= 3 MB after the client resize, returns
  `/api/blog-images/<id>`.
- `components/dashboard/blog/blog-cover-input.tsx` — browse / drag / paste URL,
  preview, remove; resizes to 1600 px JPEG q0.85 before upload (same maths as
  `listing-image-input.tsx`).
- `components/dashboard/blog/blog-image-dialog.tsx` — upload or URL + alt text,
  inserts `![alt](url)` **at the cursor**, which is the "image in the middle of
  the post" requirement.

## 4. Admin: Blog tab + list

- Sidebar (`dashboard-shell.tsx`): `{ title: "Blog", url: "/admin/blog",
  icon: FileText, badge: draftCount }` under `MODERATION`. The draft count is
  plumbed from `DashboardLayout` next to `pendingListings`.
- `lib/admin-blog.ts` — `getAdminBlogPosts({ filters, page, pageSize })`,
  `getAdminBlogCounts()` (total / published / draft), search over
  title + slug + author, filter by status and category, sort by updated or
  published. Mirrors `lib/admin-users.ts`.
- `app/[locale]/(main)/(dashboard)/admin/blog/page.tsx` + `loading.tsx`.
- `components/dashboard/blog/admin-blog-stats.tsx`, `-filters.tsx`, `-table.tsx`.
  Columns: title (+ slug, cover thumb), status, category, author, updated.
  Row menu: **Edit / View live / Publish ↔ Unpublish / Duplicate / Delete**.

## 5. Admin: the editor

`/admin/blog/new` and `/admin/blog/[id]`. Server actions in
`app/[locale]/(main)/(dashboard)/admin/blog/actions.ts` (zod schemas in
`lib/validation/blog.ts`, admin-gated, revalidating `/blog`, `/blog/[slug]`,
`/admin/blog`, `/admin`):

`saveBlogPost`, `setBlogPostPublished`, `deleteBlogPost`, `duplicateBlogPost`.

Form: two columns on `lg`; sticky action bar (Save draft / Publish / View).
Content column: title, slug (auto from title, editable, warns that changing it
breaks old links), excerpt with counter, markdown editor. Meta column: cover
image, status, publish date, category, author, tags, featured.

`components/dashboard/blog/blog-editor.tsx` (client):

- monospace textarea + toolbar (B, I, H2, H3, link, bullet, numbered, quote,
  code, image, hr)
- Write / Preview / Split tabs with live preview from the shared renderer
- `Ctrl/⌘ + B`, `+I`, `+K`, `+S` (save draft)
- drag-drop or paste an image into the textarea → upload → insert markdown
- word count + estimated read time, unsaved-changes guard

## 6. Public blog polish

- `lib/blog.ts` returns `coverImage`; the lead post is the `featured` post when
  one exists, else the newest.
- `/blog` renders real covers (falls back to the current brand gradient).
- `/blog/[slug]` renders a hero cover under the header and captions on inline
  images.
- `messages/{en,am}/social.json` gains any new `blog.*` keys and a fallback
  label for categories added by an admin.

## 7. Park Notifications & Categories

Notifications:

- remove the bell from `DesktopHeader` and `MobileHeader` (restore the
  pre-change layout), delete `NotificationBell.tsx`, delete
  `app/[locale]/(main)/(user-facing)/notifications/page.tsx`, drop the
  `notifications` message block.
- keep the `Notification` model and `lib/notifications.ts`.

Categories:

- remove `nav.categories` from `lib/config/navigation.ts` (desktop + mobile)
  and `links.categories` from `lib/config/footer.ts`.
- `app/[locale]/(main)/(user-facing)/categories/page.tsx` becomes a
  `permanentRedirect("/products")` so old links keep working.
- remove the "browse categories" card from `/contact`.
- keep the `Category` / `Industry` / `Tag` models and the `/products` category
  filter — that taxonomy is in use.

## 8. Verification of the uncommitted feature work

`npm run dev`, `npx tsc --noEmit`, `npm run lint`, then walk every surface in
en + am, light + dark, desktop + 375 px.

| Feature | Checks |
| --- | --- |
| Rating | stars on the public profile, average + count, review form auth gate, no self-review, duplicate guard, list, revalidation |
| Company profile | every field persists, avatar size/type limits, empty states, i18n |
| Follow merchant | signed-out redirect with `next`, follower count, self-follow blocked, state after reload |
| About us | copy, stats, CTA links, newsletter block, no `/categories` link |
| Newsletter | valid/invalid email, dedupe + re-subscribe, source attribution, success + error copy, row created |
| Contact | validation + field errors, row saved when email fails, ack email, helpful-links card, success state |

## 9. Risks

- The admin gate is development-open (`requireAdmin` role check commented out in
  `lib/dashboard-access.ts`); the blog admin inherits that. One uncomment away
  from shipping.
- Editing a slug breaks existing links; the UI warns, slugs stay stable by
  default.
- Posts store one title/body (no per-locale copy). Out of scope.
- Deleting a post best-effort deletes images nothing else references.

## 10. Order of work

Markdown core → images → admin list → editor → public blog → removals →
verification → docs. Commit locally only; nothing pushed to origin.

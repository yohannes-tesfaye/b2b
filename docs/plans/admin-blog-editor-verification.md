# Admin blog + parked surfaces — verification notes

What was actually run and observed while building
[`admin-blog-editor-plan.md`](./admin-blog-editor-plan.md). Everything below was
checked against a live `next dev` server with a temporary admin account that was
deleted afterwards.

## Static checks

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npm run lint` | 0 errors, 13 warnings (all pre-existing) |
| `npx next build` | compiled successfully; `/admin/blog`, `/admin/blog/[id]`, `/admin/blog/new` and `/api/blog-images/[id]` all present in the route table |
| `npx prisma migrate deploy` | `add_blog_images` applied; `prisma generate` includes `blogImage` |

## Admin blog

Live server, signed in as an admin, exercising the real server actions over
HTTP (`Next-Action` header) rather than mocking them:

| Behaviour | Evidence |
| --- | --- |
| List renders with stats, filters and pagination | `GET /en/admin/blog` → 200, shows posts, "All posts / Drafts / Published" |
| Sample-post banner logic | banner only renders when the table is empty (`isServingSamplePosts`) |
| New / edit screens render | `GET /en/admin/blog/new` and `/en/admin/blog/<id>` → 200 with title, slug, excerpt, toolbar, Write/Split/Preview, cover picker, category/author/tags |
| Create | `saveBlogPost` → `{"status":"success"}`; row visible on `/blog/<slug>` |
| Validation | empty title → `fieldErrors:{"title":"Give the post a title."}`; bad slug blocked client-side too |
| Slug collisions | saving an existing slug without an id produced `…-2` automatically |
| Publish / unpublish | `setBlogPostPublished` → public post 404s when unpublished, 200 again after republish |
| Duplicate | creates `…-copy` as a draft, unpublished |
| Delete | removes the row; orphaned uploads are cleaned best effort |
| Cover upload | `uploadBlogImage` with a real PNG file → row in `blog_image`, served from `/api/blog-images/<id>` (200, `image/png`, immutable cache header) |
| Non-admin upload attempt | rejected with "You do not have permission to upload images." |

## Markdown renderer

A post containing bold/italic/code/link, a standalone image, `##`/`###`
headings, unordered + ordered lists, a quote, a pipe table and a rule was
published and requested at `/en/blog/<slug>`. The rendered HTML contained
`<figure>` + `<figcaption>`, `<h2>`/`<h3>`, `<ul>`, `<ol>`, `<blockquote>`,
`<table>`, `<hr>` and the cover image above the body — the same component the
editor preview uses, so preview and production cannot diverge.

## Parked surfaces

| Surface | Result |
| --- | --- |
| Notification bell | removed from `DesktopHeader` and `MobileHeader`; `NotificationBell.tsx` and the `/notifications` page deleted |
| `/notifications` | route gone (build no longer lists it) |
| Categories links | removed from header nav, mobile drawer, footer and the contact "helpful links" card |
| `/categories` | 308 permanent redirect to `/en/products` (old links/bookmarks still work) |
| Notification model + `lib/notifications.ts` | untouched, so follow/review/listing actions still compile and notify silently |

## Feature verification (uncommitted work)

| Feature | Check | Result |
| --- | --- | --- |
| Rating | merchant with one 4★ review renders "4.0 out of 5" aggregate and "4 out of 5" per review, matching `merchantReview` rows | pass |
| Company profile | public profile shows verified badge, member-since, industry, country, website | pass |
| Follow merchant | anonymous visitor sees "Sign in to follow"; signed-in path is gated by `toggleFollowMerchant` | pass (anonymous) |
| About us | `/en/about` and `/am/about` render; newsletter block present; no `/categories` links left | pass |
| Newsletter | `subscribeToNewsletter` → `success` for a valid address, `emailInvalid` key for a bad one, subscriber row created then removed | pass |
| Contact | **bug found and fixed**: `utils/contact/actions.ts` was a `"use server"` module exporting `initialContactState` (an object), which made every submit throw `A "use server" file can only export async functions`. State moved to `lib/contact-form.ts`. After the fix: valid submit → `contact.success` + `contact_message` row; invalid submit → `contact.validationError` with per-field keys | fixed |

Locales: `/am/blog`, `/am/about`, `/am/contact` and `/en/...` equivalents all
return 200. No automated visual/responsive regression was run — see below.

## Not covered

- No browser automation or screenshots, so pixel-level design, focus rings and
  375 px layout were not visually inspected.
- `requireAdmin()` in `lib/dashboard-access.ts` is still development-open (role
  check commented out). The blog **actions** are gated by
  `lib/admin-guard.ts`; the blog **pages** inherit the open gate.
- Reviewer/follow mutations for a signed-in non-admin user were not exercised
  end to end.

## Second pass (2026-12-02) — independent re-run after the session was cut off

The original session stopped after the build but before the work was committed.
The full surface was re-verified against the dev server already running on
`:3000`, with a temporary admin account deleted afterwards.

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npm run lint` | 0 errors, 13 pre-existing warnings |
| `npx next build` | exit 0; `/admin/blog`, `/admin/blog/new`, `/admin/blog/[id]`, `/blog`, `/blog/[slug]`, `/api/blog-images/[id]` present |
| `npx prisma migrate status` | 13 migrations, "Database schema is up to date" |
| Public surfaces | `/en|am/blog`, `/en|am/about`, `/en|am/contact`, `/en/products` → 200; `/en/categories` → 308 to `/products` |
| Admin pages (real session) | `/en/admin/blog`, `/en/admin/blog/new`, `/en/admin` → 200 with stats, filters, editor toolbar |
| `saveBlogPost` (over HTTP `Next-Action`) | validation errors returned per field; create succeeded; same slug twice produced `…-2`; editing by id kept the original slug and updated every field |
| Publish toggle | unpublish → public URL 404; republish → 200 |
| Duplicate | created `…-copy`, unpublished, `(copy)` title |
| Delete | row removed |
| `uploadBlogImage` (multipart) | stored row, returned `/api/blog-images/<id>`; route served 200 `image/png` with `max-age=31536000, immutable`; unknown id → 404 |
| Non-admin gate | buyer session rejected by both `uploadBlogImage` and `saveBlogPost` with permission messages |
| Markdown on the public page | rendered `<h2>`, `<h3>`, `<strong>`, `<em>`, `<code>`, `<blockquote>`, `<table>`, `<hr>`, `<figure>+<figcaption>`, cover image |
| Contact | valid → `contact.success` + row; invalid → `contact.validationError` with per-field keys |
| Newsletter | valid → `newsletter.subscribed`; repeat → `newsletter.alreadySubscribed` (one row); invalid → `emailInvalid` |
| Rating | public profiles show `2.0 out of 5` / `4.0 out of 5` aggregates and per-review stars |
| Follow | anonymous visitor sees `Sign in to follow` |
| About / contact | newsletter block present; no `/categories` links |
| Parked notifications | no `NotificationBell`/`/notifications` references remain; `Notification` model and `lib/notifications.ts` untouched |

Test posts, the uploaded test image, the newsletter/contact rows and both
temporary accounts were deleted; the database is back to the 4 seeded posts
and 0 uploaded images. Everything is committed locally only — nothing was
pushed.

Still not covered: visual/responsive inspection (no browser automation), and
signed-in follow/review mutations for a non-admin user.

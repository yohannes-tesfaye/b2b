"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import { useRouter } from "@/hooks/use-router";
import { Link } from "@/i18n/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  Bold,
  CalendarDays,
  Columns2,
  Code2,
  Eye,
  ExternalLink,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Minus,
  PenLine,
  Quote,
  Save,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "cn";
import { Markdown } from "@/components/blog/Markdown";
import { BlogCoverInput } from "@/components/dashboard/blog/blog-cover-input";
import { BlogImageDialog } from "@/components/dashboard/blog/blog-image-dialog";
import { CategoryMultiSelect } from "@/components/dashboard/blog/category-multi-select";
import { TagInput } from "@/components/dashboard/blog/tag-input";
import { isValidSlug, slugify } from "@/lib/blog-slug";
import { markdownStats } from "@/lib/markdown";
import { uploadBlogImage } from "@/utils/blog/image-actions";
import { prepareImage } from "@/utils/blog/prepare-image";
import { saveBlogPost, suggestBlogSlugs } from "@/app/[locale]/(main)/(dashboard)/admin/blog/actions";

export type BlogEditorInitial = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  coverImage: string;
  categories: string[];
  authorName: string;
  tags: string[];
  featured: boolean;
  published: boolean;
  publishedAt: string;
  updatedAt?: string;
};

const STARTER_BODY = `Write the post here in markdown.

## A section heading

Ordinary paragraphs are separated by a blank line. **Bold**, *italic*, \`code\` and [links](/products) all work.

- bullet points
- another one

> A pull quote sits on its own line.

Use the image button in the toolbar (or paste/drop an image) to place a figure anywhere in the post.
`;

type View = "write" | "split" | "preview";

export function BlogEditor({
  initial,
  categories,
  tagSuggestions,
}: {
  initial: BlogEditorInitial;
  categories: string[];
  tagSuggestions: string[];
}) {
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isPending, startTransition] = useTransition();

  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id));
  const [excerpt, setExcerpt] = useState(initial.excerpt);
  const [body, setBody] = useState(initial.body);
  const [coverImage, setCoverImage] = useState(initial.coverImage);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initial.categories
  );
  const [authorName, setAuthorName] = useState(initial.authorName);
  const [tags, setTags] = useState<string[]>(initial.tags);
  const [featured, setFeatured] = useState(initial.featured);
  const [published, setPublished] = useState(initial.published);
  const [publishedAt, setPublishedAt] = useState(initial.publishedAt);
  const [view, setView] = useState<View>("write");
  const [imageOpen, setImageOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);
  const [slugSuggestions, setSlugSuggestions] = useState<string[]>([]);
  const [suggesting, setSuggesting] = useState(false);

  // Derived during render (not in an effect) so typing the title cannot
  // trigger a second render pass.
  const slugValue = slugTouched ? slug : slugify(title);

  // Ask the server for three free slugs as the title changes, so a collision
  // is visible before the admin saves.
  useEffect(() => {
    const tooShort = title.trim().length < 4;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      if (tooShort) {
        setSlugSuggestions([]);
        return;
      }

      setSuggesting(true);
      const result = await suggestBlogSlugs({ title, id: initial.id }).catch(
        () => null
      );
      if (cancelled) return;
      setSuggesting(false);
      setSlugSuggestions(result?.status === "success" ? result.slugs : []);
    }, tooShort ? 0 : 450);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [title, initial.id]);

  const stats = markdownStats(body);

  const snapshot = useCallback(
    () =>
      JSON.stringify({
        title,
        slug: slugValue,
        excerpt,
        body,
        coverImage,
        categories: selectedCategories,
        authorName,
        tags,
        featured,
        published,
        publishedAt,
      }),
    [
      title,
      slugValue,
      excerpt,
      body,
      coverImage,
      selectedCategories,
      authorName,
      tags,
      featured,
      published,
      publishedAt,
    ]
  );

  const initialSnapshot = useRef(snapshot());

  useEffect(() => {
    setDirty(snapshot() !== initialSnapshot.current);
  }, [snapshot]);

  useEffect(() => {
    if (!dirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  // --- Markdown editing helpers -------------------------------------------

  const clearError = (field: string) => {
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const replaceSelection = (
    before: string,
    after = "",
    placeholder = "text"
  ) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = body.slice(start, end) || placeholder;
    const next = body.slice(0, start) + before + selected + after + body.slice(end);
    setBody(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(
        start + before.length,
        start + before.length + selected.length
      );
    });
  };

  const prefixLine = (prefix: string) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const lineStart = body.lastIndexOf("\n", Math.max(0, start - 1)) + 1;
    const next = `${body.slice(0, lineStart)}${prefix}${body.slice(lineStart)}`;
    setBody(next);
    requestAnimationFrame(() => {
      el.focus();
      const caret = start + prefix.length;
      el.setSelectionRange(caret, caret);
    });
  };

  const insertAtCursor = (snippet: string) => {
    const el = textareaRef.current;
    if (!el) {
      setBody((current) => `${current}${snippet}`);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = body.slice(0, start) + snippet + body.slice(end);
    setBody(next);
    requestAnimationFrame(() => {
      el.focus();
      const caret = start + snippet.length;
      el.setSelectionRange(caret, caret);
    });
  };

  const uploadInlineImage = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("image/")) {
        toast.error("Choose a JPG, PNG or WebP image.");
        return;
      }
      setUploading(true);
      try {
        const prepared = await prepareImage(file);
        const formData = new FormData();
        formData.set(
          "file",
          new File([prepared.blob], "inline.jpg", { type: "image/jpeg" })
        );
        formData.set("width", String(prepared.width));
        formData.set("height", String(prepared.height));

        const result = await uploadBlogImage(formData);
        if (result.status === "error") {
          toast.error(result.message);
          return;
        }
        insertAtCursor(`\n\n![](${result.url})\n\n`);
        toast.success("Image added to the post");
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Could not upload that image."
        );
      } finally {
        setUploading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [body]
  );

  const handleShortcut = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const meta = event.metaKey || event.ctrlKey;
    if (!meta) return;

    if (event.key.toLowerCase() === "b") {
      event.preventDefault();
      replaceSelection("**", "**", "bold text");
    } else if (event.key.toLowerCase() === "i") {
      event.preventDefault();
      replaceSelection("*", "*", "italic text");
    } else if (event.key.toLowerCase() === "k") {
      event.preventDefault();
      replaceSelection("[", "](/products)", "link text");
    } else if (event.key.toLowerCase() === "s") {
      event.preventDefault();
      save();
    }
  };

  // --- Save ---------------------------------------------------------------

  const save = (publishOverride?: boolean) => {
    const nextPublished = publishOverride ?? published;

    if (!title.trim()) {
      setFieldErrors({ title: "Give the post a title." });
      toast.error("The post needs a title.");
      return;
    }

    if (slugValue && !isValidSlug(slugValue)) {
      setFieldErrors({ slug: "Use lowercase letters, numbers and hyphens." });
      toast.error("Fix the slug before saving.");
      return;
    }

    startTransition(async () => {
      const result = await saveBlogPost({
        id: initial.id,
        title,
        slug: slugValue || slugify(title),
        excerpt,
        body,
        coverImage,
        categories:
          selectedCategories.length > 0
            ? selectedCategories
            : [categories[0] ?? "trade"],
        authorName: authorName || "Ethio Trade",
        tags,
        featured,
        published: nextPublished,
        publishedAt,
      });

      if (result.status === "error") {
        setFieldErrors(result.fieldErrors ?? {});
        toast.error(result.message);
        return;
      }

      setFieldErrors({});
      setPublished(nextPublished);
      initialSnapshot.current = JSON.stringify({
        title,
        slug: result.slug,
        excerpt,
        body,
        coverImage,
        categories: selectedCategories,
        authorName,
        tags,
        featured,
        published: nextPublished,
        publishedAt,
      });
      setDirty(false);
      toast.success(
        nextPublished
          ? initial.id
            ? "Post updated and live"
            : "Post published"
          : "Draft saved"
      );

      if (!initial.id) {
        router.replace(`/admin/blog/${result.id}`);
      } else {
        router.refresh();
      }
    });
  };

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <Button
            render={<Link href="/admin/blog" />}
            nativeButton={false}
            variant="ghost"
            size="icon-sm"
            aria-label="Back to blog list"
          >
            <ArrowLeft />
          </Button>
          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold sm:text-xl">
              {initial.id ? "Edit post" : "New post"}
            </h2>
            <p className="text-xs text-muted-foreground">
              Markdown with cover and inline images ·{" "}
              {stats.words.toLocaleString()} words · {stats.minutes} min read
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {dirty ? (
            <span className="text-xs text-amber-600 dark:text-amber-400">
              Unsaved changes
            </span>
          ) : null}
          {initial.id && published ? (
            <Button
              render={
                <a
                  href={`/blog/${slugValue || initial.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
              nativeButton={false}
              variant="outline"
              size="sm"
            >
              <ExternalLink />
              View
            </Button>
          ) : null}
          <Button type="submit" size="sm" disabled={isPending}>
            {isPending ? <Loader2 className="animate-spin" /> : <Save />}
            {published ? "Update post" : "Save draft"}
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_330px]">
        {/* Content column */}
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl border bg-card p-3 sm:p-5">
            <div className="space-y-1.5">
              <Label htmlFor="post-title" className="text-xs font-medium">
                Title
              </Label>
              <Input
                id="post-title"
                value={title}
                placeholder="What is this post about?"
                maxLength={160}
                aria-invalid={Boolean(fieldErrors.title)}
                onChange={(event) => {
                  setTitle(event.target.value);
                  clearError("title");
                }}
                className="h-11 w-full text-base font-semibold sm:text-lg"
              />
              {fieldErrors.title ? (
                <p className="text-xs text-destructive">{fieldErrors.title}</p>
              ) : null}
            </div>

            <div className="mt-4 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="post-slug" className="text-xs font-medium">
                  URL slug
                </Label>
                {slugTouched ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSlugTouched(false);
                      setSlug("");
                    }}
                    className="text-[11px] font-medium text-brand hover:underline"
                  >
                    Use title again
                  </button>
                ) : null}
              </div>
              <div className="flex min-w-0 items-center gap-1.5 rounded-lg border border-input bg-transparent px-2.5 transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30">
                <span className="shrink-0 font-mono text-xs text-muted-foreground">
                  /blog/
                </span>
                <Input
                  id="post-slug"
                  value={slugValue}
                  spellCheck={false}
                  autoCapitalize="none"
                  aria-invalid={Boolean(fieldErrors.slug)}
                  onChange={(event) => {
                    setSlugTouched(true);
                    setSlug(event.target.value.toLowerCase().replace(/\s+/g, "-"));
                  }}
                  onBlur={() => {
                    if (!slugTouched) return;
                    setSlug(slugify(slugValue));
                  }}
                  className="h-9 min-w-0 flex-1 border-0 bg-transparent px-0 font-mono text-sm shadow-none focus-visible:ring-0"
                />
              </div>
              {fieldErrors.slug ? (
                <p className="text-xs text-destructive">{fieldErrors.slug}</p>
              ) : slugTouched ? (
                <p className="text-[11px] text-muted-foreground">
                  Changing a slug breaks existing links to this post.
                </p>
              ) : (
                <p className="text-[11px] text-muted-foreground">
                  Generated from the title — edit to override.
                </p>
              )}

              {slugSuggestions.length ? (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                    {suggesting ? (
                      <Loader2 className="size-3 animate-spin" />
                    ) : (
                      <Sparkles className="size-3" />
                    )}
                    Unique slugs
                  </span>
                  {slugSuggestions.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => {
                        setSlug(option);
                        setSlugTouched(true);
                        clearError("slug");
                      }}
                      className={cn(
                        "max-w-full truncate rounded-full border px-2 py-0.5 font-mono text-[11px] transition-colors",
                        slugValue === option
                          ? "border-brand bg-brand/10 text-brand"
                          : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                      )}
                    >
                      /{option}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="mt-4 space-y-1.5 border-t pt-4">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="post-excerpt" className="text-xs font-medium">
                  Description
                </Label>
                <span className="text-[11px] text-muted-foreground">
                  {excerpt.length}/400
                </span>
              </div>
              <Textarea
                id="post-excerpt"
                value={excerpt}
                rows={3}
                maxLength={400}
                placeholder="One or two sentences shown on the blog card and in search results."
                onChange={(event) => setExcerpt(event.target.value)}
                className="min-h-20 resize-y text-sm"
              />
              <p className="text-[11px] text-muted-foreground">
                Shown on the blog card and in search results.
              </p>
            </div>
          </div>

          {/* Editor */}
          <div className="overflow-hidden rounded-xl border bg-card">
            <div className="flex flex-wrap items-center gap-1 border-b bg-muted/30 px-2 py-1.5">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Bold"
                title="Bold (Ctrl+B)"
                disabled={isPending}
                onClick={() => replaceSelection("**", "**", "bold text")}
              >
                <Bold />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Italic"
                title="Italic (Ctrl+I)"
                disabled={isPending}
                onClick={() => replaceSelection("*", "*", "italic text")}
              >
                <Italic />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Heading 2"
                title="Heading 2"
                disabled={isPending}
                onClick={() => prefixLine("## ")}
              >
                <Heading2 />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Heading 3"
                title="Heading 3"
                disabled={isPending}
                onClick={() => prefixLine("### ")}
              >
                <Heading3 />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Link"
                title="Link (Ctrl+K)"
                disabled={isPending}
                onClick={() => replaceSelection("[", "](/products)", "link text")}
              >
                <Link2 />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Bulleted list"
                title="Bulleted list"
                disabled={isPending}
                onClick={() => prefixLine("- ")}
              >
                <List />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Numbered list"
                title="Numbered list"
                disabled={isPending}
                onClick={() => prefixLine("1. ")}
              >
                <ListOrdered />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Quote"
                title="Quote"
                disabled={isPending}
                onClick={() => prefixLine("> ")}
              >
                <Quote />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Code block"
                title="Code block"
                disabled={isPending}
                onClick={() => replaceSelection("\n```\n", "\n```\n", "code")}
              >
                <Code2 />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Divider"
                title="Divider"
                disabled={isPending}
                onClick={() => insertAtCursor("\n\n---\n\n")}
              >
                <Minus />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Insert image"
                title="Insert image"
                disabled={isPending || uploading}
                onClick={() => setImageOpen(true)}
              >
                {uploading ? <Loader2 className="animate-spin" /> : <ImagePlus />}
              </Button>

              <div className="ml-auto flex items-center gap-0.5 rounded-lg bg-background p-0.5">
                {(
                  [
                    { value: "write", label: "Write", icon: PenLine },
                    { value: "split", label: "Split", icon: Columns2 },
                    { value: "preview", label: "Preview", icon: Eye },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => setView(tab.value)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors",
                      view === tab.value
                        ? "bg-muted text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                    aria-pressed={view === tab.value}
                  >
                    <tab.icon className="size-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div
              className={cn(
                "grid",
                view === "split" ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"
              )}
            >
              {view !== "preview" ? (
                <textarea
                  ref={textareaRef}
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  onKeyDown={handleShortcut}
                  onDrop={(event) => {
                    const file = event.dataTransfer.files?.[0];
                    if (file) {
                      event.preventDefault();
                      void uploadInlineImage(file);
                    }
                  }}
                  onPaste={(event) => {
                    const file = Array.from(event.clipboardData.files ?? [])[0];
                    if (file) {
                      event.preventDefault();
                      void uploadInlineImage(file);
                    }
                  }}
                  spellCheck
                  placeholder={STARTER_BODY}
                  aria-label="Post body in markdown"
                  className={cn(
                    "min-h-[420px] w-full resize-y bg-transparent p-3 font-mono text-[13px] leading-relaxed outline-none sm:p-4",
                    view === "split" && "lg:min-h-[560px] lg:border-r"
                  )}
                />
              ) : null}

              {view !== "write" ? (
                <div className="min-h-[240px] overflow-x-auto p-3 sm:p-4">
                  <Markdown>{body}</Markdown>
                </div>
              ) : null}
            </div>

            <div className="flex items-center justify-between border-t bg-muted/20 px-3 py-1.5 text-[11px] text-muted-foreground">
              <span>
                Drop or paste an image to place it at the cursor · Ctrl/⌘+S saves
              </span>
              <span>{stats.words.toLocaleString()} words</span>
            </div>
          </div>
        </div>

        {/* Meta column */}
        <div className="space-y-3 lg:sticky lg:top-4 lg:self-start">
          <div className="space-y-3 rounded-xl border bg-card p-3">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="post-published" className="text-xs font-medium">
                  Published
                </Label>
                <p className="text-[11px] text-muted-foreground">
                  {published ? "Live on /blog" : "Saved as a draft"}
                </p>
              </div>
              <Switch
                id="post-published"
                checked={published}
                onCheckedChange={(checked) => setPublished(Boolean(checked))}
              />
            </div>

            <div className="flex items-center justify-between border-t pt-3">
              <div>
                <Label htmlFor="post-featured" className="text-xs font-medium">
                  Featured
                </Label>
                <p className="text-[11px] text-muted-foreground">
                  Leads the blog page
                </p>
              </div>
              <Switch
                id="post-featured"
                checked={featured}
                onCheckedChange={(checked) => setFeatured(Boolean(checked))}
              />
            </div>

            <div className="border-t pt-3">
              <Label htmlFor="post-date" className="text-xs font-medium">
                Publish date
              </Label>
              <div className="relative mt-1">
                <CalendarDays
                  className="absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="post-date"
                  type="date"
                  value={publishedAt}
                  onChange={(event) => setPublishedAt(event.target.value)}
                  className="h-8 pl-7 text-xs"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2 border-t pt-3">
              <Button type="submit" disabled={isPending} className="w-full">
                {isPending ? <Loader2 className="animate-spin" /> : <Save />}
                {published ? "Update post" : "Save draft"}
              </Button>
              {published ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isPending}
                  onClick={() => save(false)}
                >
                  Move back to drafts
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isPending}
                  onClick={() => save(true)}
                >
                  Publish now
                </Button>
              )}
            </div>
          </div>

          <div className="rounded-xl border bg-card p-3">
            <BlogCoverInput
              value={coverImage}
              onChange={setCoverImage}
              disabled={isPending}
            />
          </div>

          <div className="space-y-3 rounded-xl border bg-card p-3">
            <div>
              <Label htmlFor="post-categories" className="text-xs font-medium">
                Categories
              </Label>
              <div className="mt-1">
                <CategoryMultiSelect
                  id="post-categories"
                  value={selectedCategories}
                  options={categories}
                  disabled={isPending}
                  invalid={Boolean(fieldErrors.categories)}
                  onChange={(next) => {
                    setSelectedCategories(next);
                    clearError("categories");
                  }}
                />
              </div>
              {fieldErrors.categories ? (
                <p className="mt-1 text-[11px] text-destructive">
                  {fieldErrors.categories}
                </p>
              ) : (
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Pick one or more. They drive the public category filters.
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="post-author" className="text-xs font-medium">
                Author
              </Label>
              <Input
                id="post-author"
                value={authorName}
                maxLength={80}
                onChange={(event) => setAuthorName(event.target.value)}
                className="mt-1 h-8 text-xs"
              />
            </div>

            <div>
              <Label htmlFor="post-tags" className="text-xs font-medium">
                Tags
              </Label>
              <TagInput
                id="post-tags"
                value={tags}
                suggestions={tagSuggestions}
                disabled={isPending}
                onChange={setTags}
              />
              <p className="mt-1 text-[11px] text-muted-foreground">
                Type to search suggestions, press Enter or comma to add a
                #tag. Up to 12.
              </p>
            </div>

            {initial.updatedAt ? (
              <p className="border-t pt-2 text-[11px] text-muted-foreground">
                Last saved {initial.updatedAt}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <BlogImageDialog
        open={imageOpen}
        onOpenChange={setImageOpen}
        onInsert={insertAtCursor}
      />
    </form>
  );
}

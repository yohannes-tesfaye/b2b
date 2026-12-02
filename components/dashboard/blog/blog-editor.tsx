"use client";

import {
  useCallback,
  useEffect,
  useMemo,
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
  Star,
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
import { isValidSlug, slugify } from "@/lib/blog-slug";
import { markdownStats } from "@/lib/markdown";
import { uploadBlogImage } from "@/utils/blog/image-actions";
import { prepareImage } from "@/utils/blog/prepare-image";
import { saveBlogPost } from "@/app/[locale]/(main)/(dashboard)/admin/blog/actions";

export type BlogEditorInitial = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  coverImage: string;
  category: string;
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
}: {
  initial: BlogEditorInitial;
  categories: string[];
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
  const [category, setCategory] = useState(initial.category);
  const [authorName, setAuthorName] = useState(initial.authorName);
  const [tagsInput, setTagsInput] = useState(initial.tags.join(", "));
  const [featured, setFeatured] = useState(initial.featured);
  const [published, setPublished] = useState(initial.published);
  const [publishedAt, setPublishedAt] = useState(initial.publishedAt);
  const [view, setView] = useState<View>("write");
  const [imageOpen, setImageOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);

  // Derived during render (not in an effect) so typing the title cannot
  // trigger a second render pass.
  const slugValue = slugTouched ? slug : slugify(title);

  const tags = useMemo(
    () =>
      tagsInput
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
        .slice(0, 12),
    [tagsInput]
  );

  const stats = markdownStats(body);

  const snapshot = useCallback(
    () =>
      JSON.stringify({
        title,
        slug: slugValue,
        excerpt,
        body,
        coverImage,
        category,
        authorName,
        tags: tagsInput,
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
      category,
      authorName,
      tagsInput,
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
        category: category || categories[0] || "trade",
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
        category,
        authorName,
        tags: tagsInput,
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
          <div className="rounded-xl border bg-card p-3 sm:p-4">
            <Label htmlFor="post-title" className="sr-only">
              Post title
            </Label>
            <Input
              id="post-title"
              value={title}
              placeholder="Post title"
              maxLength={160}
              aria-invalid={Boolean(fieldErrors.title)}
              onChange={(event) => {
                setTitle(event.target.value);
                clearError("title");
              }}
              className="h-auto border-0 bg-transparent px-0 py-1 text-xl font-semibold shadow-none focus-visible:ring-0 sm:text-2xl"
            />
            {fieldErrors.title ? (
              <p className="mt-1 text-xs text-destructive">{fieldErrors.title}</p>
            ) : null}

            <div className="mt-2 flex items-center gap-1.5 border-t pt-2 text-xs text-muted-foreground">
              <span className="shrink-0 font-mono">/blog/</span>
              <Input
                value={slugValue}
                aria-label="Post slug"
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
                className="h-7 flex-1 border-0 bg-transparent px-1 font-mono text-xs shadow-none focus-visible:ring-0"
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

            <div className="mt-3 border-t pt-3">
              <Label htmlFor="post-excerpt" className="text-xs">
                Excerpt
              </Label>
              <Textarea
                id="post-excerpt"
                value={excerpt}
                rows={2}
                maxLength={400}
                placeholder="One or two sentences shown on the blog card and in search results."
                onChange={(event) => setExcerpt(event.target.value)}
                className="mt-1 min-h-16 resize-y text-sm"
              />
              <p className="mt-1 text-right text-[11px] text-muted-foreground">
                {excerpt.length}/400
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
              <Label htmlFor="post-category" className="text-xs font-medium">
                Category
              </Label>
              <Input
                id="post-category"
                value={category}
                list="blog-categories"
                placeholder="sourcing"
                onChange={(event) => setCategory(event.target.value)}
                className="mt-1 h-8 text-xs"
              />
              <datalist id="blog-categories">
                {categories.map((option) => (
                  <option key={option} value={option} />
                ))}
              </datalist>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Pick a known one or type a new category.
              </p>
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
              <Input
                id="post-tags"
                value={tagsInput}
                placeholder="sourcing, export, pricing"
                onChange={(event) => setTagsInput(event.target.value)}
                className="mt-1 h-8 text-xs"
              />
              <p className="mt-1 text-[11px] text-muted-foreground">
                Comma separated, up to 12.
              </p>
              {tags.length ? (
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] text-muted-foreground"
                    >
                      <Star className="size-2.5" aria-hidden="true" />
                      {tag}
                    </span>
                  ))}
                </div>
              ) : null}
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

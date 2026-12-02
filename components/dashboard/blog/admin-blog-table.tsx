"use client";

import { useState, useTransition } from "react";
import { Link } from "@/i18n/navigation";
import { useRouter } from "@/hooks/use-router";
import { toast } from "sonner";
import {
  Copy,
  ExternalLink,
  Eye,
  FileText,
  MoreHorizontal,
  PenSquare,
  Star,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DeleteBlogPostDialog,
  type BlogPostTarget,
} from "@/components/dashboard/blog/blog-post-dialogs";
import {
  adminBlogHref,
  type AdminBlogQuery,
} from "@/lib/admin-blog-query";
import type { AdminBlogPostRow } from "@/lib/admin-blog";
import {
  duplicateBlogPost,
  setBlogPostPublished,
} from "@/app/[locale]/(main)/(dashboard)/admin/blog/actions";

function pageNumbers(current: number, total: number) {
  const pages = new Set<number>([1, total]);
  for (let page = current - 1; page <= current + 1; page += 1) {
    if (page > 1 && page < total) pages.add(page);
  }
  return Array.from(pages).sort((a, b) => a - b);
}

function formatDate(value: Date | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function CoverThumb({ post }: { post: AdminBlogPostRow }) {
  return (
    <span className="relative block size-11 shrink-0 overflow-hidden rounded-lg border bg-muted">
      {post.coverImage ? (
        // Covers may be data URLs or /api/blog-images paths.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={post.coverImage}
          alt=""
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-muted-foreground">
          <FileText className="size-4" aria-hidden="true" />
        </span>
      )}
    </span>
  );
}

function StatusBadge({ post }: { post: AdminBlogPostRow }) {
  return post.published ? (
    <Badge variant="secondary" className="gap-1">
      <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
      Published
    </Badge>
  ) : (
    <Badge variant="outline" className="gap-1">
      <span className="size-1.5 rounded-full bg-amber-500" aria-hidden="true" />
      Draft
    </Badge>
  );
}

function PostActions({
  post,
  onDelete,
}: {
  post: AdminBlogPostRow;
  onDelete: (post: AdminBlogPostRow) => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const togglePublished = () => {
    startTransition(async () => {
      const result = await setBlogPostPublished(post.id, !post.published);
      if (result.status === "error") {
        toast.error(result.message ?? "Could not update the post.");
        return;
      }
      toast.success(post.published ? "Moved back to drafts" : "Post published");
      router.refresh();
    });
  };

  const duplicate = () => {
    startTransition(async () => {
      const result = await duplicateBlogPost(post.id);
      if (result.status === "error") {
        toast.error(result.message ?? "Could not duplicate the post.");
        return;
      }
      toast.success("Copy created as a draft");
      router.refresh();
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="size-9 sm:size-8"
            aria-label={`Actions for ${post.title}`}
            disabled={isPending}
          />
        }
      >
        <MoreHorizontal />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>Post</DropdownMenuLabel>
        <DropdownMenuItem
          onClick={() => router.push(`/admin/blog/${post.id}`)}
        >
          <PenSquare />
          Edit post
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => window.open(`/blog/${post.slug}`, "_blank")}>
          <ExternalLink />
          {post.published ? "View live post" : "Preview draft"}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={togglePublished}>
          <Eye />
          {post.published ? "Unpublish" : "Publish now"}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={duplicate}>
          <Copy />
          Duplicate
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={() => onDelete(post)}>
          <Trash2 />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AdminBlogTable({
  posts,
  total,
  query,
}: {
  posts: AdminBlogPostRow[];
  total: number;
  query: AdminBlogQuery;
}) {
  const router = useRouter();
  const [target, setTarget] = useState<BlogPostTarget | null>(null);

  const goToPage = (page: number) => {
    router.replace(adminBlogHref({ ...query, page }));
  };

  const totalPages = Math.max(1, Math.ceil(total / query.pageSize));
  const pages = pageNumbers(query.page, totalPages);
  const hasFilters = Boolean(
    query.q || query.status !== "all" || query.category !== "all"
  );

  return (
    <div className="space-y-4">
      <div className="hidden rounded-xl border md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Post</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Author</TableHead>
              <TableHead>Publish date</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead className="w-10 text-right">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {posts.length ? (
              posts.map((post) => (
                <TableRow
                  key={post.id}
                  className="cursor-pointer"
                  onClick={() => router.push(`/admin/blog/${post.id}`)}
                >
                  <TableCell className="max-w-80">
                    <div className="flex items-center gap-2.5">
                      <CoverThumb post={post} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-sm font-medium">
                            {post.title}
                          </span>
                          {post.featured ? (
                            <Star
                              className="size-3.5 shrink-0 fill-amber-400 text-amber-400"
                              aria-label="Featured"
                            />
                          ) : null}
                        </div>
                        <span className="block truncate text-xs text-muted-foreground">
                          /blog/{post.slug}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge post={post} />
                  </TableCell>
                  <TableCell className="text-sm capitalize">
                    {post.categories.join(", ")}
                  </TableCell>
                  <TableCell className="max-w-36 truncate text-sm">
                    {post.authorName}
                  </TableCell>
                  <TableCell className="text-sm whitespace-nowrap">
                    {formatDate(post.publishedAt)}
                  </TableCell>
                  <TableCell className="text-sm whitespace-nowrap text-muted-foreground">
                    {formatDate(post.updatedAt)}
                  </TableCell>
                  <TableCell
                    className="text-right"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <PostActions
                      post={post}
                      onDelete={(row) =>
                        setTarget({
                          id: row.id,
                          title: row.title,
                          published: row.published,
                        })
                      }
                    />
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="h-40">
                  <EmptyState hasFilters={hasFilters} />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="md:hidden">
        <div className="overflow-hidden rounded-xl border bg-card">
          <div className="flex items-center justify-between border-b bg-muted/30 px-4 py-2.5 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">
              {total} post{total === 1 ? "" : "s"}
            </span>
            <span className="capitalize">{query.status}</span>
          </div>
          {posts.length ? (
            <ul className="divide-y">
              {posts.map((post) => (
                <li key={post.id} className="flex items-center gap-3 px-3 py-3">
                  <Link
                    href={`/admin/blog/${post.id}`}
                    className="flex min-w-0 flex-1 items-center gap-3"
                  >
                    <CoverThumb post={post} />
                    <div className="min-w-0 flex-1">
                      <span className="line-clamp-2 text-sm font-medium">
                        {post.title}
                      </span>
                      <div className="mt-1 flex items-center gap-1.5">
                        <StatusBadge post={post} />
                        <span className="truncate text-xs text-muted-foreground capitalize">
                          · {post.categories.join(", ")}
                        </span>
                      </div>
                      <span className="mt-1 block truncate text-xs text-muted-foreground">
                        Updated {formatDate(post.updatedAt)}
                      </span>
                    </div>
                  </Link>
                  <PostActions
                    post={post}
                    onDelete={(row) =>
                      setTarget({
                        id: row.id,
                        title: row.title,
                        published: row.published,
                      })
                    }
                  />
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-6">
              <EmptyState hasFilters={hasFilters} />
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <p className="text-sm text-muted-foreground">
            {total} post{total === 1 ? "" : "s"} total
          </p>
          <Select
            value={String(query.pageSize)}
            onValueChange={(value) =>
              value &&
              router.replace(
                adminBlogHref({ ...query, pageSize: Number(value), page: 1 })
              )
            }
          >
            <SelectTrigger className="w-full sm:w-24" aria-label="Posts per page">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10 / page</SelectItem>
              <SelectItem value="20">20 / page</SelectItem>
              <SelectItem value="50">50 / page</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Pagination className="mx-0 w-auto justify-start sm:justify-end">
          <PaginationContent>
            <PaginationItem>
              <Button
                variant="outline"
                size="sm"
                className="flex-1 sm:flex-none"
                onClick={() => goToPage(Math.max(1, query.page - 1))}
                disabled={query.page <= 1}
              >
                Previous
              </Button>
            </PaginationItem>
            {pages.map((page, index) => {
              const previous = pages[index - 1];
              return (
                <PaginationItem key={page} className="hidden sm:block">
                  {previous && page - previous > 1 ? (
                    <span className="px-1 text-xs text-muted-foreground">…</span>
                  ) : null}
                  <Button
                    variant={page === query.page ? "outline" : "ghost"}
                    size="icon-sm"
                    onClick={() => goToPage(page)}
                    aria-current={page === query.page ? "page" : undefined}
                    aria-label={`Page ${page}`}
                    className="hidden sm:inline-flex"
                  >
                    {page}
                  </Button>
                </PaginationItem>
              );
            })}
            <PaginationItem>
              <Button
                variant="outline"
                size="sm"
                className="flex-1 sm:flex-none"
                onClick={() => goToPage(Math.min(totalPages, query.page + 1))}
                disabled={query.page >= totalPages}
              >
                Next
              </Button>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>

      <DeleteBlogPostDialog
        open={Boolean(target)}
        onOpenChange={(open) => !open && setTarget(null)}
        post={target}
        onDeleted={() => {
          setTarget(null);
          router.refresh();
        }}
      />
    </div>
  );
}

function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-6 text-center">
      <div className="rounded-full bg-muted p-2 text-muted-foreground">
        <FileText className="size-5" aria-hidden="true" />
      </div>
      <p className="text-sm font-medium">No posts match these filters.</p>
      <p className="text-xs text-muted-foreground">
        {hasFilters
          ? "Try clearing the search or filters."
          : "Write your first post to fill the blog."}
      </p>
      {hasFilters ? (
        <Button
          render={<Link href="/admin/blog" />}
          variant="outline"
          size="sm"
          nativeButton={false}
        >
          Clear filters
        </Button>
      ) : (
        <Button
          render={<Link href="/admin/blog/new" />}
          size="sm"
          nativeButton={false}
        >
          New post
        </Button>
      )}
    </div>
  );
}

"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogPopup,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { deleteBlogPost } from "@/app/[locale]/(main)/(dashboard)/admin/blog/actions";

export type BlogPostTarget = {
  id: string;
  title: string;
  published: boolean;
};

export function DeleteBlogPostDialog({
  open,
  onOpenChange,
  post,
  onDeleted,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  post: BlogPostTarget | null;
  onDeleted?: () => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleDelete = () => {
    if (!post) return;
    setError(null);
    startTransition(async () => {
      const result = await deleteBlogPost(post.id);
      if (result.status === "error") {
        setError(result.message ?? "Could not delete the post.");
        return;
      }
      toast.success("Post deleted");
      onOpenChange(false);
      onDeleted?.();
    });
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogPopup>
        <AlertDialogTitle>Delete this post?</AlertDialogTitle>
        <AlertDialogDescription>
          <span className="font-medium text-foreground">{post?.title}</span>{" "}
          will be removed from the admin list
          {post?.published ? " and from the public blog" : ""}. This cannot be
          undone.
        </AlertDialogDescription>

        {error ? (
          <p className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
            {error}
          </p>
        ) : null}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <AlertDialogCancel disabled={isPending}>Keep post</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={isPending}
            className="bg-destructive/10 text-destructive hover:bg-destructive/20"
          >
            {isPending ? "Deleting…" : "Delete post"}
          </AlertDialogAction>
        </div>
      </AlertDialogPopup>
    </AlertDialog>
  );
}

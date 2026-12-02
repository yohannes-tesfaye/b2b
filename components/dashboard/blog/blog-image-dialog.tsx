"use client";

import { useRef, useState } from "react";
import { ImagePlus, Link2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { uploadBlogImage } from "@/utils/blog/image-actions";
import { prepareImage } from "@/utils/blog/prepare-image";

/**
 * "Insert image in the middle of the post". Uploads (or links) an image, then
 * hands back the markdown to drop at the cursor.
 */
export function BlogImageDialog({
  open,
  onOpenChange,
  onInsert,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInsert: (markdown: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState("");
  const [alt, setAlt] = useState("");
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setUrl("");
    setAlt("");
    setBusy(false);
  };

  const insert = (src: string, altText: string) => {
    const clean = src.trim();
    if (!clean) {
      toast.error("Add an image first.");
      return;
    }
    onInsert(`\n\n![${altText.trim()}](${clean})\n\n`);
    reset();
    onOpenChange(false);
  };

  const upload = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Choose a JPG, PNG or WebP image.");
      return;
    }

    setBusy(true);
    try {
      const prepared = await prepareImage(file);
      const formData = new FormData();
      formData.set(
        "file",
        new File([prepared.blob], "inline.jpg", { type: "image/jpeg" })
      );
      formData.set("width", String(prepared.width));
      formData.set("height", String(prepared.height));
      formData.set("alt", alt);

      const result = await uploadBlogImage(formData);
      if (result.status === "error") {
        toast.error(result.message);
        return;
      }

      setUrl(result.url);
      toast.success("Image uploaded — press Insert to place it.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not upload that image."
      );
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset();
        onOpenChange(next);
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Insert an image</DialogTitle>
          <DialogDescription>
            The image is added where your cursor is. Upload a file or paste a
            link, add a caption, then insert.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="blog-image-alt" className="text-xs">
              Caption / alt text
            </Label>
            <Input
              id="blog-image-alt"
              value={alt}
              maxLength={160}
              placeholder="Port of Djibouti, morning shift"
              onChange={(event) => setAlt(event.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(event) => void upload(event.target.files?.[0])}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() => fileRef.current?.click()}
            >
              {busy ? <Loader2 className="animate-spin" /> : <ImagePlus />}
              {busy ? "Uploading…" : "Upload image"}
            </Button>
            <span className="text-xs text-muted-foreground">
              JPG, PNG or WebP. Resized to 1600 px.
            </span>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="blog-image-url" className="text-xs">
              …or an image link
            </Label>
            <div className="relative">
              <Link2
                className="absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="blog-image-url"
                value={url}
                inputMode="url"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="https://example.com/photo.jpg"
                className="pl-7"
                onChange={(event) => setUrl(event.target.value)}
              />
            </div>
          </div>

          {url ? (
            <div className="overflow-hidden rounded-lg border bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={alt || "Image preview"}
                className="max-h-52 w-full object-contain"
              />
            </div>
          ) : null}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              reset();
              onOpenChange(false);
            }}
            disabled={busy}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={() => insert(url, alt)}
            disabled={busy || !url.trim()}
          >
            Insert image
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

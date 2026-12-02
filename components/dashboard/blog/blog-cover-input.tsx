"use client";

import { useRef, useState } from "react";
import { ImagePlus, Link2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { uploadBlogImage } from "@/utils/blog/image-actions";
import { prepareImage } from "@/utils/blog/prepare-image";

/**
 * Cover image picker for the blog editor: upload a file (resized in the
 * browser, stored in `blog_image`) or paste an https:// link. The value is the
 * URL the post stores in `coverImage`.
 */
export function BlogCoverInput({
  value,
  onChange,
  disabled = false,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState("");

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
        new File([prepared.blob], "cover.jpg", { type: "image/jpeg" })
      );
      formData.set("width", String(prepared.width));
      formData.set("height", String(prepared.height));

      const result = await uploadBlogImage(formData);
      if (result.status === "error") {
        toast.error(result.message);
        return;
      }

      onChange(result.url);
      toast.success("Cover image uploaded");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not upload that image."
      );
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const applyLink = () => {
    const url = link.trim();
    if (!url) return;
    if (!/^https?:\/\/\S+$/i.test(url)) {
      toast.error("Enter a link starting with http:// or https://.");
      return;
    }
    onChange(url);
    setLink("");
  };

  return (
    <div className="space-y-2">
      <Label htmlFor="cover-image" className="text-xs font-medium">
        Cover image
      </Label>
      <p className="text-[11px] text-muted-foreground">
        Shown on the blog card and at the top of the post. 1600 px wide works
        best.
      </p>

      {value ? (
        <div className="relative overflow-hidden rounded-lg border bg-muted">
          {/* Cover can be an uploaded path, a data URL, or a remote link. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Cover preview"
            className="aspect-[16/10] w-full object-cover"
          />
          <Button
            type="button"
            variant="secondary"
            size="icon-sm"
            className="absolute top-1.5 right-1.5"
            aria-label="Remove cover image"
            disabled={disabled || busy}
            onClick={() => onChange("")}
          >
            <Trash2 />
          </Button>
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled || busy}
          onClick={() => fileRef.current?.click()}
          className="flex aspect-[16/10] w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed bg-muted/30 text-xs text-muted-foreground transition-colors hover:border-foreground/20 hover:bg-muted/50 disabled:opacity-60"
        >
          <ImagePlus className="size-5" aria-hidden="true" />
          {busy ? "Uploading…" : "Click to upload a cover"}
        </button>
      )}

      <input
        ref={fileRef}
        id="cover-image"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(event) => void upload(event.target.files?.[0])}
      />

      <div className="flex items-center gap-1.5">
        {value ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="shrink-0"
            disabled={disabled || busy}
            onClick={() => fileRef.current?.click()}
          >
            <ImagePlus />
            Replace
          </Button>
        ) : null}
        <div className="relative flex-1">
          <Link2
            className="absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={link}
            placeholder="…or paste an image URL"
            inputMode="url"
            autoCapitalize="none"
            spellCheck={false}
            className="h-8 pl-7 text-xs"
            disabled={disabled || busy}
            onChange={(event) => setLink(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                applyLink();
              }
            }}
            onBlur={applyLink}
          />
        </div>
      </div>
    </div>
  );
}

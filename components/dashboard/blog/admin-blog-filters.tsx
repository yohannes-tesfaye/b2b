"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "@/hooks/use-router";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  adminBlogHref,
  DEFAULT_ADMIN_BLOG_QUERY,
  type AdminBlogQuery,
} from "@/lib/admin-blog-query";

const STATUS_TABS = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Drafts" },
];

const SORT_OPTIONS = [
  { value: "updated", label: "Last updated" },
  { value: "published", label: "Publish date" },
  { value: "title", label: "Title A–Z" },
];

export function AdminBlogFilters({
  query,
  categories,
}: {
  query: AdminBlogQuery;
  categories: string[];
}) {
  const router = useRouter();
  const [localQ, setLocalQ] = useState(query.q);
  const [syncedQ, setSyncedQ] = useState(query.q);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isPending, startTransition] = useTransition();

  if (query.q !== syncedQ) {
    setSyncedQ(query.q);
    setLocalQ(query.q);
  }

  const update = (patch: Partial<AdminBlogQuery>) => {
    startTransition(() => {
      router.replace(adminBlogHref({ ...query, ...patch, page: 1 }));
    });
  };

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (localQ !== query.q) update({ q: localQ });
    }, 400);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localQ]);

  return (
    <div
      className="flex flex-col gap-3 rounded-xl border bg-card p-3"
      aria-busy={isPending}
    >
      <Tabs
        value={query.status}
        onValueChange={(value) => update({ status: String(value) })}
      >
        <TabsList className="h-9 w-full snap-x justify-start overflow-x-auto sm:w-auto">
          {STATUS_TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value} className="px-2.5">
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
        <Input
          placeholder="Search title, slug, author, tag..."
          value={localQ}
          onChange={(event) => setLocalQ(event.target.value)}
          className="col-span-2 w-full sm:w-64"
          aria-label="Search posts"
        />

        <Select
          value={query.category}
          onValueChange={(value) => value && update({ category: value })}
        >
          <SelectTrigger className="w-full sm:w-40" aria-label="Post category">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={query.sort}
          onValueChange={(value) => value && update({ sort: value })}
        >
          <SelectTrigger className="w-full sm:w-40" aria-label="Sort posts">
            <SelectValue placeholder="Sort" />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="col-span-2 w-full justify-center sm:w-auto"
          disabled={isPending}
          onClick={() => {
            setLocalQ("");
            startTransition(() => {
              router.replace(adminBlogHref(DEFAULT_ADMIN_BLOG_QUERY));
            });
          }}
        >
          <RotateCcw />
          Reset filters
        </Button>
      </div>
    </div>
  );
}

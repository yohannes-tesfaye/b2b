"use client";

import { useMemo, useRef, useState } from "react";
import { Hash, X } from "lucide-react";
import { cn } from "cn";

/** `#sourcing` in, `sourcing` out. */
function cleanTag(value: string) {
  return value.trim().replace(/^#+/, "").replace(/\s+/g, " ").slice(0, 30);
}

/**
 * Tag field rendered as `#tag` chips with suggestions drawn from tags already
 * used on other posts. Enter, comma or Tab commits the text; Backspace on an
 * empty input removes the last chip.
 */
export function TagInput({
  id,
  value,
  suggestions,
  onChange,
  disabled,
  max = 12,
}: {
  id?: string;
  value: string[];
  suggestions: string[];
  onChange: (next: string[]) => void;
  disabled?: boolean;
  max?: number;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const pool = useMemo(() => {
    const seen = new Set(value.map((tag) => tag.toLowerCase()));
    return suggestions
      .filter((tag) => !seen.has(tag.toLowerCase()))
      .filter((tag) =>
        query ? tag.toLowerCase().includes(query.toLowerCase()) : true
      )
      .slice(0, 8);
  }, [suggestions, value, query]);

  const cleanQuery = cleanTag(query);
  const canAddMore = value.length < max;
  const showAdd =
    canAddMore &&
    cleanQuery.length > 0 &&
    !value.some((tag) => tag.toLowerCase() === cleanQuery.toLowerCase()) &&
    !suggestions.some((tag) => tag.toLowerCase() === cleanQuery.toLowerCase());

  const add = (raw: string) => {
    const tag = cleanTag(raw);
    if (!tag || !canAddMore) return;
    if (value.some((item) => item.toLowerCase() === tag.toLowerCase())) {
      setQuery("");
      return;
    }
    onChange([...value, tag]);
    setQuery("");
    setActive(0);
    setOpen(false);
  };

  const remove = (tag: string) => {
    onChange(value.filter((item) => item !== tag));
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === "," || event.key === "Tab") {
      if (cleanQuery) {
        event.preventDefault();
        add(cleanQuery);
      }
      return;
    }

    if (event.key === "Backspace" && !query && value.length) {
      event.preventDefault();
      remove(value[value.length - 1] as string);
      return;
    }

    if (event.key === "ArrowDown" && pool.length) {
      event.preventDefault();
      setOpen(true);
      setActive((current) => (current + 1) % pool.length);
      return;
    }

    if (event.key === "ArrowUp" && pool.length) {
      event.preventDefault();
      setOpen(true);
      setActive((current) => (current - 1 + pool.length) % pool.length);
      return;
    }

    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
  };

  return (
    <div className="relative mt-1">
      <div
        className={cn(
          "flex min-h-8 w-full flex-wrap items-center gap-1 rounded-lg border border-input bg-transparent px-2 py-1 text-xs transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30",
          disabled && "pointer-events-none opacity-50"
        )}
        onClick={() => inputRef.current?.focus()}
      >
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-0.5 rounded-full bg-foreground/5 px-2 py-0.5 text-[10px] font-medium text-foreground"
          >
            <Hash className="size-2.5 text-muted-foreground" aria-hidden="true" />
            {tag}
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                remove(tag);
              }}
              className="ml-0.5 rounded-full text-muted-foreground transition-colors hover:text-destructive"
              aria-label={`Remove ${tag}`}
            >
              <X className="size-2.5" />
            </button>
          </span>
        ))}

        <input
          ref={inputRef}
          id={id}
          value={query}
          disabled={disabled || !canAddMore}
          placeholder={value.length ? "" : "sourcing, export, pricing"}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setActive(0);
          }}
          onKeyDown={handleKeyDown}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            // Let a suggestion's click land before the list closes.
            window.setTimeout(() => setOpen(false), 100);
          }}
          className="min-w-16 flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground"
        />
      </div>

      {open && (pool.length > 0 || showAdd) ? (
        <ul
          role="listbox"
          className="absolute top-full left-0 z-50 mt-1 max-h-56 w-full overflow-auto rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg"
        >
          {pool.map((tag, index) => (
            <li key={tag}>
              <button
                type="button"
                role="option"
                aria-selected={index === active}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => add(tag)}
                className={cn(
                  "flex w-full items-center gap-1 rounded-md px-2 py-1.5 text-left text-xs",
                  index === active
                    ? "bg-accent text-accent-foreground"
                    : "hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <Hash className="size-3 text-muted-foreground" aria-hidden="true" />
                {tag}
              </button>
            </li>
          ))}

          {showAdd ? (
            <li>
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => add(cleanQuery)}
                className="flex w-full items-center gap-1 rounded-md px-2 py-1.5 text-left text-xs text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              >
                <Hash className="size-3" aria-hidden="true" />
                Add “{cleanQuery}”
              </button>
            </li>
          ) : null}
        </ul>
      ) : null}
    </div>
  );
}

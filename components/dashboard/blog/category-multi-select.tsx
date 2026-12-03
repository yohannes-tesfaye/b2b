"use client";

import { ChevronDown, X } from "lucide-react";
import { cn } from "cn";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/**
 * Multi-select for a post's categories. Base UI checkbox items keep the menu
 * open (`closeOnClick` defaults to false), so an editor can tick several
 * categories in one pass.
 */
export function CategoryMultiSelect({
  id,
  value,
  options,
  onChange,
  disabled,
  invalid,
}: {
  id?: string;
  value: string[];
  options: string[];
  onChange: (next: string[]) => void;
  disabled?: boolean;
  invalid?: boolean;
}) {
  const selected = options.filter((option) => value.includes(option));
  const extras = value.filter((option) => !options.includes(option));

  const toggle = (option: string, checked: boolean) => {
    const next = checked
      ? [...value.filter((item) => item !== option), option]
      : value.filter((item) => item !== option);
    onChange(next);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        id={id}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        className={cn(
          "flex min-h-8 w-full items-center justify-between gap-1.5 rounded-lg border border-input bg-transparent px-2 py-1 text-left text-xs transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30",
          !selected.length && !extras.length && "text-muted-foreground"
        )}
      >
        <span className="flex flex-1 flex-wrap items-center gap-1">
          {selected.length || extras.length ? (
            [...selected, ...extras].map((option) => (
              <span
                key={option}
                className="inline-flex items-center rounded-full bg-brand/10 px-2 py-0.5 text-[10px] font-semibold text-brand"
              >
                {option}
              </span>
            ))
          ) : (
            <span>Choose categories</span>
          )}
        </span>
        <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-56">
        {options.map((option) => (
          <DropdownMenuCheckboxItem
            key={option}
            checked={value.includes(option)}
            onCheckedChange={(checked) => toggle(option, Boolean(checked))}
            className="text-xs"
          >
            {option}
          </DropdownMenuCheckboxItem>
        ))}

        {value.length ? (
          <>
            <DropdownMenuSeparator />
            <button
              type="button"
              onClick={() => onChange([])}
              className="flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-xs text-muted-foreground outline-hidden hover:bg-accent hover:text-accent-foreground"
            >
              <X className="size-3.5" />
              Clear categories
            </button>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

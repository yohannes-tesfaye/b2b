import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "cn";
import {
  parseInline,
  parseMarkdown,
  type BlockNode,
  type InlineNode,
} from "@/lib/markdown";

/**
 * Renders the markdown AST from `lib/markdown.ts`.
 *
 * Shared by the public post page and the admin editor's live preview, so the
 * two can never drift. No HTML is injected anywhere — every node becomes a
 * React element.
 */

const EXTERNAL = /^(?:https?:|mailto:|tel:)/i;

function Inline({ nodes }: { nodes: InlineNode[] }): ReactNode {
  return nodes.map((node, index) => {
    const key = `${node.type}-${index}`;

    switch (node.type) {
      case "strong":
        return (
          <strong key={key} className="font-semibold text-foreground">
            {node.value}
          </strong>
        );
      case "em":
        return (
          <em key={key} className="italic">
            {node.value}
          </em>
        );
      case "code":
        return (
          <code
            key={key}
            className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground"
          >
            {node.value}
          </code>
        );
      case "link": {
        const className =
          "font-medium text-brand underline-offset-4 hover:underline";
        if (!node.href) return <span key={key}>{node.label}</span>;
        if (EXTERNAL.test(node.href)) {
          return (
            <a
              key={key}
              href={node.href}
              className={className}
              target="_blank"
              rel="noopener noreferrer"
            >
              {node.label}
            </a>
          );
        }
        return (
          <Link key={key} href={node.href} className={className}>
            {node.label}
          </Link>
        );
      }
      case "image":
        return <MarkdownImage key={key} src={node.src} alt={node.alt} compact />;
      default:
        return <span key={key}>{node.value}</span>;
    }
  });
}

function MarkdownImage({
  src,
  alt,
  compact = false,
}: {
  src: string;
  alt: string;
  compact?: boolean;
}) {
  if (!src) return null;

  return (
    <figure className={compact ? "my-2" : "my-6"}>
      <span className="block overflow-hidden rounded-xl border border-border bg-muted/40">
        {/* Markdown images have unknown intrinsic size and can be data URLs. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="h-auto w-full object-cover"
        />
      </span>
      {alt ? (
        <figcaption className="mt-2 text-center text-xs text-muted-foreground">
          {alt}
        </figcaption>
      ) : null}
    </figure>
  );
}

function Block({ block }: { block: BlockNode }) {
  switch (block.type) {
    case "heading": {
      const className = cn(
        "font-heading font-semibold tracking-tight text-foreground",
        block.level === 1 && "mt-8 text-2xl sm:text-3xl",
        block.level === 2 && "mt-8 text-xl sm:text-2xl",
        block.level === 3 && "mt-6 text-lg sm:text-xl"
      );
      if (block.level === 1) {
        return (
          <h2 className={className}>
            <Inline nodes={block.spans} />
          </h2>
        );
      }
      if (block.level === 2) {
        return (
          <h2 className={className}>
            <Inline nodes={block.spans} />
          </h2>
        );
      }
      return (
        <h3 className={className}>
          <Inline nodes={block.spans} />
        </h3>
      );
    }

    case "paragraph":
      return (
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base sm:leading-7">
          <Inline nodes={block.spans} />
        </p>
      );

    case "quote":
      return (
        <blockquote className="border-l-2 border-brand/40 bg-muted/40 py-2 pl-4 text-sm italic leading-relaxed text-muted-foreground sm:text-base">
          <Inline nodes={block.spans} />
        </blockquote>
      );

    case "list":
      return block.ordered ? (
        <ol className="ml-5 list-decimal space-y-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {block.items.map((item, index) => (
            <li key={index} className="pl-1">
              <Inline nodes={item} />
            </li>
          ))}
        </ol>
      ) : (
        <ul className="ml-1 space-y-2">
          {block.items.map((item, index) => (
            <li
              key={index}
              className="flex gap-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base"
            >
              <span
                aria-hidden
                className="mt-2 size-1.5 shrink-0 rounded-full bg-brand/60"
              />
              <span>
                <Inline nodes={item} />
              </span>
            </li>
          ))}
        </ul>
      );

    case "code":
      return (
        <pre className="overflow-x-auto rounded-xl border border-border bg-muted/50 p-4 text-xs leading-relaxed">
          <code className="font-mono text-foreground">{block.value}</code>
        </pre>
      );

    case "figure":
      return <MarkdownImage src={block.src} alt={block.alt} />;

    case "hr":
      return <hr className="border-border" />;

    case "table":
      return (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-muted/50">
              <tr>
                {block.header.map((cell, index) => (
                  <th
                    key={index}
                    className="border-b border-border px-3 py-2 text-xs font-semibold text-foreground"
                  >
                    <Inline nodes={cell} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="border-b border-border last:border-0">
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      className="px-3 py-2 align-top text-muted-foreground"
                    >
                      <Inline nodes={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    default:
      return null;
  }
}

export function Markdown({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  const blocks = parseMarkdown(children ?? "");

  if (!blocks.length) {
    return <p className="text-sm text-muted-foreground">Nothing to preview yet.</p>;
  }

  return (
    <div className={cn("space-y-5", className)}>
      {blocks.map((block, index) => (
        <Block key={index} block={block} />
      ))}
    </div>
  );
}

/** Inline-only rendering, for excerpts and one-line previews. */
export function MarkdownInline({ children }: { children: string }) {
  return <Inline nodes={parseInline(children ?? "")} />;
}

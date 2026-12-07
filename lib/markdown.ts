/**
 * Markdown for blog posts.
 *
 * A small, dependency-free tokenizer shared by the public post page and the
 * admin editor preview, so what an editor previews is exactly what readers
 * get. It never produces HTML strings — it emits a typed AST that
 * `<Markdown>` turns into React nodes, which keeps authoring safe without a
 * sanitizer.
 *
 * Supported block syntax:
 *   `# ` / `## ` / `### `  headings (h4+ collapse to h3)
 *   `- ` `* ` `+ `        unordered lists
 *   `1. `                 ordered lists
 *   `> `                  block quotes
 *   ```lang               fenced code blocks
 *   `---` / `***`         horizontal rules
 *   `| a | b |`           pipe tables with a `|---|` delimiter row
 *   `![alt](src)`         a line that is only an image becomes a figure
 *   blank-line separated  paragraphs
 *
 * Inline syntax: **bold**, *italic* / _italic_, `code`, [text](url),
 * ![alt](src).
 */

export type InlineNode =
  | { type: "text"; value: string }
  | { type: "strong"; value: string }
  | { type: "em"; value: string }
  | { type: "code"; value: string }
  | { type: "link"; href: string; label: string }
  | { type: "image"; src: string; alt: string };

export type BlockNode =
  | { type: "heading"; level: 1 | 2 | 3; spans: InlineNode[] }
  | { type: "paragraph"; spans: InlineNode[] }
  | { type: "list"; ordered: boolean; items: InlineNode[][] }
  | { type: "quote"; spans: InlineNode[] }
  | { type: "code"; lang: string; value: string }
  | { type: "figure"; src: string; alt: string }
  | { type: "hr" }
  | {
      type: "table";
      header: InlineNode[][];
      rows: InlineNode[][][];
    };

/** `![alt](src)` | `[label](href)` | `**bold**` | `*em*` | `_em_` | `` `code` `` */
const INLINE_PATTERN =
  /!\[([^\]]*)\]\(([^)\s]*)\)|\[([^\]]+)\]\(([^)\s]*)\)|\*\*([^*]+)\*\*|\*([^*\n]+)\*|_([^_\n]+)_|`([^`]+)`/g;

const IMAGE_ONLY = /^!\[([^\]]*)\]\(([^)\s]*)\)$/;
const HEADING = /^(#{1,6})\s+(.*)$/;
const UNORDERED = /^[-*+]\s+(.*)$/;
const ORDERED = /^\d+[.)]\s+(.*)$/;
const QUOTE = /^>\s?(.*)$/;
const RULE = /^(?:-{3,}|\*{3,}|_{3,})$/;
const FENCE = /^```\s*([\w+-]*)\s*$/;
const TABLE_DIVIDER = /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?$/;

/** Splits inline markdown into text / emphasis / link / image nodes. */
export function parseInline(text: string): InlineNode[] {
  const nodes: InlineNode[] = [];
  let lastIndex = 0;

  INLINE_PATTERN.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = INLINE_PATTERN.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push({ type: "text", value: text.slice(lastIndex, match.index) });
    }

    if (match[1] !== undefined && match[2] !== undefined) {
      nodes.push({ type: "image", alt: match[1], src: match[2] });
    } else if (match[3] !== undefined && match[4] !== undefined) {
      nodes.push({ type: "link", label: match[3], href: match[4] });
    } else if (match[5] !== undefined) {
      nodes.push({ type: "strong", value: match[5] });
    } else if (match[6] !== undefined) {
      nodes.push({ type: "em", value: match[6] });
    } else if (match[7] !== undefined) {
      nodes.push({ type: "em", value: match[7] });
    } else if (match[8] !== undefined) {
      nodes.push({ type: "code", value: match[8] });
    }

    lastIndex = INLINE_PATTERN.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push({ type: "text", value: text.slice(lastIndex) });
  }

  return nodes.length ? nodes : [{ type: "text", value: text }];
}

function splitRow(line: string): string[] {
  let trimmed = line.trim();
  if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
  if (trimmed.endsWith("|")) trimmed = trimmed.slice(0, -1);
  return trimmed.split("|").map((cell) => cell.trim());
}

/** Tokenizes a markdown document into renderable blocks. */
export function parseMarkdown(source: string): BlockNode[] {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const blocks: BlockNode[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index] ?? "";
    const trimmed = line.trim();

    if (!trimmed) {
      index += 1;
      continue;
    }

    // Fenced code block.
    const fence = FENCE.exec(trimmed);
    if (fence) {
      const lang = fence[1] ?? "";
      const body: string[] = [];
      index += 1;
      while (index < lines.length && !/^```/.test((lines[index] ?? "").trim())) {
        body.push(lines[index] ?? "");
        index += 1;
      }
      index += 1; // closing fence (or EOF)
      blocks.push({ type: "code", lang, value: body.join("\n") });
      continue;
    }

    if (RULE.test(trimmed)) {
      blocks.push({ type: "hr" });
      index += 1;
      continue;
    }

    const heading = HEADING.exec(trimmed);
    if (heading) {
      const raw = heading[1]?.length ?? 1;
      const level = (raw >= 3 ? 3 : raw) as 1 | 2 | 3;
      blocks.push({
        type: "heading",
        level,
        spans: parseInline(heading[2]?.trim() ?? ""),
      });
      index += 1;
      continue;
    }

    // A line that is only an image renders as a figure.
    const figure = IMAGE_ONLY.exec(trimmed);
    if (figure) {
      blocks.push({ type: "figure", alt: figure[1] ?? "", src: figure[2] ?? "" });
      index += 1;
      continue;
    }

    // Table: header row, delimiter row, then body rows.
    if (trimmed.includes("|") && index + 1 < lines.length) {
      const next = (lines[index + 1] ?? "").trim();
      if (TABLE_DIVIDER.test(next) && next.includes("-")) {
        const header = splitRow(trimmed).map(parseInline);
        const rows: InlineNode[][][] = [];
        index += 2;
        while (index < lines.length) {
          const row = (lines[index] ?? "").trim();
          if (!row || !row.includes("|")) break;
          rows.push(splitRow(row).map(parseInline));
          index += 1;
        }
        blocks.push({ type: "table", header, rows });
        continue;
      }
    }

    // Block quote: consecutive `>` lines.
    if (QUOTE.test(trimmed)) {
      const quoted: string[] = [];
      while (index < lines.length) {
        const current = (lines[index] ?? "").trim();
        if (!QUOTE.test(current)) break;
        quoted.push((QUOTE.exec(current)?.[1] ?? "").trim());
        index += 1;
      }
      blocks.push({ type: "quote", spans: parseInline(quoted.join(" ")) });
      continue;
    }

    // Lists.
    const firstUnordered = UNORDERED.exec(trimmed);
    const firstOrdered = ORDERED.exec(trimmed);
    if (firstUnordered || firstOrdered) {
      const ordered = Boolean(firstOrdered);
      const marker = ordered ? ORDERED : UNORDERED;
      const items: InlineNode[][] = [];

      while (index < lines.length) {
        const current = (lines[index] ?? "").trim();
        if (!current) break;
        const item = marker.exec(current);
        if (item) {
          items.push(parseInline(item[1]?.trim() ?? ""));
          index += 1;
          continue;
        }
        // A non-marker line inside a list continues the previous item.
        if (!UNORDERED.test(current) && !ORDERED.test(current)) {
          const last = items[items.length - 1];
          if (last) last.push({ type: "text", value: ` ${current}` });
          index += 1;
          continue;
        }
        break;
      }

      blocks.push({ type: "list", ordered, items });
      continue;
    }

    // Paragraph: collect until a blank line or the start of another block.
    const paragraph: string[] = [];
    while (index < lines.length) {
      const current = (lines[index] ?? "").trim();
      if (!current) break;
      if (
        paragraph.length > 0 &&
        (HEADING.test(current) ||
          FENCE.test(current) ||
          RULE.test(current) ||
          IMAGE_ONLY.test(current) ||
          QUOTE.test(current) ||
          UNORDERED.test(current) ||
          ORDERED.test(current))
      ) {
        break;
      }
      paragraph.push(current);
      index += 1;
    }

    blocks.push({ type: "paragraph", spans: parseInline(paragraph.join(" ")) });
  }

  return blocks;
}

/** Word count and reading time for an editor counter and the post header. */
export function markdownStats(source: string) {
  const words = source.trim() ? source.trim().split(/\s+/).length : 0;
  return { words, minutes: Math.max(1, Math.round(words / 220)) };
}

/** Rough plain-text version, used for the meta description fallback. */
export function markdownToText(source: string) {
  return parseMarkdown(source)
    .map((block) => {
      switch (block.type) {
        case "heading":
        case "paragraph":
        case "quote":
          return block.spans.map((span) => ("value" in span ? span.value : "")).join("");
        case "list":
          return block.items.map((item) => item.map((span) => ("value" in span ? span.value : "")).join("")).join(" ");
        case "code":
          return block.value;
        case "figure":
          return block.alt;
        default:
          return "";
      }
    })
    .filter(Boolean)
    .join("\n\n")
    .trim();
}

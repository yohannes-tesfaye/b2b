export type CustomField = { label: string; value: string };

export const CUSTOM_FIELD_LIMITS = {
  maxFields: 10,
  label: 40,
  value: 240,
  /** Max serialized payload size (JSON string length). */
  payload: 4000,
} as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cleanText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  // Strip control chars (keep newlines out of single-line spec values).
  const stripped = value.replace(/[\u0000-\u001f\u007f]/g, " ").trim();
  return stripped.slice(0, max);
}

/**
 * Tolerant reader for DB/unknown input. Never throws; returns only complete rows.
 * Used by display surfaces so corrupt/partial data can't break a page.
 */
export function parseCustomFields(input: unknown): CustomField[] {
  let rows: unknown = input;

  if (typeof rows === "string") {
    const trimmed = rows.trim();
    if (!trimmed) return [];
    try {
      rows = JSON.parse(trimmed);
    } catch {
      return [];
    }
  }

  if (!Array.isArray(rows)) return [];

  const out: CustomField[] = [];
  for (const row of rows) {
    if (!isRecord(row)) continue;
    const label = cleanText(row.label, CUSTOM_FIELD_LIMITS.label);
    const value = cleanText(row.value, CUSTOM_FIELD_LIMITS.value);
    if (!label || !value) continue;
    out.push({ label, value });
    if (out.length >= CUSTOM_FIELD_LIMITS.maxFields) break;
  }
  return out;
}

/**
 * Lossless reader for the editor/draft. Preserves blank and half-filled rows so
 * "Add field" and mid-keystroke state survive the JSON round-trip.
 */
export function readCustomFieldRows(input: unknown): CustomField[] {
  let rows: unknown = input;

  if (typeof rows === "string") {
    const trimmed = rows.trim();
    if (!trimmed) return [];
    try {
      rows = JSON.parse(trimmed);
    } catch {
      return [];
    }
  }

  if (!Array.isArray(rows)) return [];

  const out: CustomField[] = [];
  for (const row of rows) {
    if (!isRecord(row)) continue;
    const label = cleanText(row.label, CUSTOM_FIELD_LIMITS.label);
    const value = cleanText(row.value, CUSTOM_FIELD_LIMITS.value);
    out.push({ label, value });
    if (out.length >= CUSTOM_FIELD_LIMITS.maxFields) break;
  }
  return out;
}

export function serializeCustomFields(fields: CustomField[]): string {
  return JSON.stringify(readCustomFieldRows(fields));
}

export type CustomFieldIssue = { index: number; field: "label" | "value" | "row"; message: string };

/**
 * Strict normalizer for write paths. Returns normalized fields plus issues.
 * Empty rows (both blank) are dropped silently.
 */
export function normalizeCustomFields(input: unknown): {
  fields: CustomField[];
  issues: CustomFieldIssue[];
} {
  let rows: unknown = input;

  if (typeof rows === "string") {
    const trimmed = rows.trim();
    if (!trimmed || trimmed === "[]") return { fields: [], issues: [] };
    try {
      rows = JSON.parse(trimmed);
    } catch {
      return { fields: [], issues: [{ index: -1, field: "row", message: "Custom fields format is invalid." }] };
    }
  }

  if (rows == null) return { fields: [], issues: [] };
  if (!Array.isArray(rows)) {
    return { fields: [], issues: [{ index: -1, field: "row", message: "Custom fields format is invalid." }] };
  }

  if (rows.length > CUSTOM_FIELD_LIMITS.maxFields) {
    return {
      fields: [],
      issues: [{ index: -1, field: "row", message: `Add up to ${CUSTOM_FIELD_LIMITS.maxFields} custom fields.` }],
    };
  }

  const issues: CustomFieldIssue[] = [];
  const fields: CustomField[] = [];
  const seenLabels = new Set<string>();

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (!isRecord(row)) {
      issues.push({ index: i, field: "row", message: "Custom field entry is invalid." });
      continue;
    }

    const rawLabel = typeof row.label === "string" ? row.label : "";
    const rawValue = typeof row.value === "string" ? row.value : "";
    const label = rawLabel.replace(/[\u0000-\u001f\u007f]/g, " ").trim();
    const value = rawValue.replace(/[\u0000-\u001f\u007f]/g, " ").trim();

    // Drop fully empty rows silently.
    if (!label && !value) continue;

    if (!label) {
      issues.push({ index: i, field: "label", message: "Enter a label for each custom field." });
      continue;
    }
    if (label.length > CUSTOM_FIELD_LIMITS.label) {
      issues.push({ index: i, field: "label", message: `Label must be ${CUSTOM_FIELD_LIMITS.label} characters or fewer.` });
      continue;
    }
    if (!value) {
      issues.push({ index: i, field: "value", message: "Enter a value for each custom field." });
      continue;
    }
    if (value.length > CUSTOM_FIELD_LIMITS.value) {
      issues.push({ index: i, field: "value", message: `Value must be ${CUSTOM_FIELD_LIMITS.value} characters or fewer.` });
      continue;
    }

    const key = label.toLowerCase();
    if (seenLabels.has(key)) {
      issues.push({ index: i, field: "label", message: "Custom field labels must be unique." });
      continue;
    }
    seenLabels.add(key);
    fields.push({ label, value });
  }

  return { fields, issues };
}

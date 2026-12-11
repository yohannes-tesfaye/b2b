"use client";

import { Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CUSTOM_FIELD_LIMITS,
  readCustomFieldRows,
  serializeCustomFields,
  type CustomField,
} from "@/lib/listing-custom-fields";
import { FormField } from "./form-field";

function rowsFromValue(value: string): CustomField[] {
  return readCustomFieldRows(value);
}

/**
 * Owner-defined spec rows (label/value). Stored as a JSON string in the
 * listing draft/form payload and parsed server-side by listingSchema.
 */
export function CustomFieldsInput({
  value,
  error,
  onChange,
  onTouch,
}: {
  value: string;
  error?: string;
  onChange: (value: string) => void;
  onTouch: () => void;
}) {
  const t = useTranslations("listingForm.customFields");
  const rows = rowsFromValue(value);
  const canAdd = rows.length < CUSTOM_FIELD_LIMITS.maxFields;

  const commit = (next: CustomField[], touch = false) => {
    onChange(serializeCustomFields(next));
    if (touch) onTouch();
  };

  const updateRow = (index: number, patch: Partial<CustomField>) => {
    const next = rows.map((row, i) => (i === index ? { ...row, ...patch } : row));
    commit(next);
  };

  const removeRow = (index: number) => {
    commit(rows.filter((_, i) => i !== index), true);
  };

  const addRow = () => {
    if (!canAdd) return;
    commit([...rows, { label: "", value: "" }], true);
  };

  return (
    <FormField
      id="customFields"
      label={t("title")}
      error={error}
      hint={t("hint")}
      optional
    >
      <div className="space-y-3">
        {rows.length === 0 ? (
          <p className="rounded-md border border-dashed px-3 py-3 text-xs text-muted-foreground">
            {t("empty")}
          </p>
        ) : null}

        {rows.map((row, index) => (
          <div
            key={index}
            className="grid gap-2 rounded-md border p-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
          >
            <div className="space-y-1">
              <label
                htmlFor={`custom-field-label-${index}`}
                className="text-[11px] font-medium text-muted-foreground"
              >
                {t("label")}
              </label>
              <Input
                id={`custom-field-label-${index}`}
                value={row.label}
                maxLength={CUSTOM_FIELD_LIMITS.label}
                placeholder={t("labelPlaceholder")}
                onChange={(e) => updateRow(index, { label: e.target.value })}
                onBlur={onTouch}
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor={`custom-field-value-${index}`}
                className="text-[11px] font-medium text-muted-foreground"
              >
                {t("value")}
              </label>
              <Input
                id={`custom-field-value-${index}`}
                value={row.value}
                maxLength={CUSTOM_FIELD_LIMITS.value}
                placeholder={t("valuePlaceholder")}
                onChange={(e) => updateRow(index, { value: e.target.value })}
                onBlur={onTouch}
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-9 w-9 text-muted-foreground hover:text-destructive"
              onClick={() => removeRow(index)}
              aria-label={t("remove")}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}

        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] text-muted-foreground">
            {t("count", { count: rows.length, max: CUSTOM_FIELD_LIMITS.maxFields })}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addRow}
            disabled={!canAdd}
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            {t("add")}
          </Button>
        </div>
      </div>
    </FormField>
  );
}

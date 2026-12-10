"use client";

import { useLocale } from "next-intl";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LISTING_CATEGORIES } from "@/lib/listings";
import { LISTING_LIMITS } from "@/lib/validation/listing";
import {
  ETHIOPIA_REGIONS,
  formatEthiopiaLocation,
  getEthiopiaRegion,
} from "@/lib/config/ethiopia-locations";
import { FormField } from "./form-field";
import { TextField } from "./text-field";
import type { StepProps } from "./types";

/** Basics grid: category plus the measurable listing facts. */
export function StepBasicsGrid({
  values,
  errors,
  onChange,
  onTouch,
}: StepProps) {
  const locale = useLocale() === "am" ? "am" : "en";
  const selectedRegion = getEthiopiaRegion(values.regionSlug);
  const cityOptions = selectedRegion?.cities ?? [];

  const syncLocation = (regionSlug: string, citySlug: string) => {
    const label = formatEthiopiaLocation(regionSlug, citySlug, locale);
    if (label) onChange("location", label);
  };

  return (
    <div className="grid gap-(--spacing-4) sm:grid-cols-2">
      <FormField id="category" label="Category" error={errors.category}>
        <Select
          value={values.category}
          onValueChange={(value) => {
            onChange("category", String(value ?? ""));
            onTouch("category");
          }}
        >
          <SelectTrigger
            id="category"
            aria-invalid={Boolean(errors.category)}
            className="h-(--spacing-12) w-full rounded-xl border-border bg-card px-(--spacing-4) aria-invalid:border-warm aria-invalid:ring-warm/15"
          >
            <SelectValue placeholder="Select a category" />
          </SelectTrigger>
          <SelectContent>
            {LISTING_CATEGORIES.map((category) => (
              <SelectItem key={category.value} value={category.value}>
                {category.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <TextField
        id="quantity"
        label="Quantity"
        value={values.quantity}
        error={errors.quantity}
        hint="Amount and unit, e.g. 500 kg."
        placeholder="e.g. 500 kg"
        maxLength={LISTING_LIMITS.quantity}
        onChange={(value) => onChange("quantity", value)}
        onTouch={() => onTouch("quantity")}
      />

      <FormField id="regionSlug" label="Region" error={errors.regionSlug}>
        <Select
          value={values.regionSlug}
          onValueChange={(value) => {
            const next = String(value ?? "");
            onChange("regionSlug", next);
            onChange("citySlug", "");
            syncLocation(next, "");
            onTouch("regionSlug");
          }}
        >
          <SelectTrigger
            id="regionSlug"
            aria-invalid={Boolean(errors.regionSlug)}
            className="h-(--spacing-12) w-full rounded-xl border-border bg-card px-(--spacing-4) aria-invalid:border-warm aria-invalid:ring-warm/15"
          >
            <SelectValue placeholder="Select a region" />
          </SelectTrigger>
          <SelectContent>
            {ETHIOPIA_REGIONS.map((region) => (
              <SelectItem key={region.slug} value={region.slug}>
                {locale === "am" ? region.nameAm : region.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <FormField id="citySlug" label="City (optional)" error={errors.citySlug}>
        <Select
          value={values.citySlug}
          onValueChange={(value) => {
            const next = String(value ?? "");
            onChange("citySlug", next);
            syncLocation(values.regionSlug, next);
            onTouch("citySlug");
          }}
          disabled={!values.regionSlug}
        >
          <SelectTrigger
            id="citySlug"
            aria-invalid={Boolean(errors.citySlug)}
            className="h-(--spacing-12) w-full rounded-xl border-border bg-card px-(--spacing-4) aria-invalid:border-warm aria-invalid:ring-warm/15"
          >
            <SelectValue placeholder={values.regionSlug ? "Select a city" : "Select a region first"} />
          </SelectTrigger>
          <SelectContent>
            {cityOptions.map((city) => (
              <SelectItem key={city.slug} value={city.slug}>
                {locale === "am" ? city.nameAm : city.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <TextField
        id="location"
        label="Location label"
        value={values.location}
        error={errors.location}
        hint="Auto-filled from region and city. You can adjust it."
        placeholder="e.g. Addis Ababa, Ethiopia"
        maxLength={LISTING_LIMITS.location}
        onChange={(value) => onChange("location", value)}
        onTouch={() => onTouch("location")}
      />
      <TextField
        id="durationDays"
        label="Listing duration (days)"
        value={values.durationDays}
        error={errors.durationDays}
        hint="How long the listing stays live once approved. 1–365 days."
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={LISTING_LIMITS.durationDaysMaxLength}
        digitsOnly
        onChange={(value) => onChange("durationDays", value)}
        onTouch={() => onTouch("durationDays")}
      />
    </div>
  );
}

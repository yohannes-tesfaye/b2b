"use client";

import { useRouter as useI18nRouter } from "@/i18n/navigation";
import { useRouter as useProgressRouter } from "@bprogress/next/app";

/**
 * Locale-aware router that also drives the global progress bar. Wrapping
 * next-intl's router through BProgress's custom-router mode keeps the usual
 * push/replace/back semantics while showing the bar on programmatic navigation.
 */
export function useRouter() {
  const router = useI18nRouter();
  return useProgressRouter({ customRouter: () => router });
}

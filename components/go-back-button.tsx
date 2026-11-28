"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "@/hooks/use-router";
export function GoBackButton({ label }: { label: string }) {
  const router = useRouter();

  return (
    <Button
      type="button"
      variant="outline"
      className="h-11 px-5"
      onClick={() => router.back()}
    >
      {label}
    </Button>
  );
}

"use client";

import { useToyRuntime } from "@/components/toy-runtime";

export function ToyHeaderBadge() {
  const { ready, inToy } = useToyRuntime();
  if (!ready) return null;
  return (
    <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
      {inToy ? "B 站 Toy" : "网页预览"}
    </span>
  );
}

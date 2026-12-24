import { Suspense } from "react";
import { SearchResults } from "@/components/search-results";

export const metadata = {
  title: "搜索 · 掌机移植图鉴",
};

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-lg border border-dashed border-border px-4 py-12 text-center text-sm text-muted-foreground">
          正在搜索…
        </div>
      }
    >
      <SearchResults />
    </Suspense>
  );
}

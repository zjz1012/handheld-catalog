"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { searchCatalog } from "@/data/catalog";

export function SearchResults() {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const hits = searchCatalog(q);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">搜索</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {q
            ? `“${q}” 显示 ${hits.length} 条结果${hits.length === 40 ? "，已到单次上限" : ""}`
            : "在顶部搜索移植、汉化、机型或视频标题。"}
        </p>
      </div>
      {q && hits.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border px-4 py-12 text-center text-sm text-muted-foreground">
          没有找到相关条目。可以换个游戏名、汉化组或机型再试。
        </div>
      ) : (
        <div className="panel divide-y divide-border">
          {hits.map((hit) => (
            <Link key={`${hit.kind}-${hit.href}`} href={hit.href} className="block px-4 py-3 hover:bg-secondary">
              <p className="text-xs text-primary">{hit.kind}</p>
              <p className="mt-1 font-medium text-foreground">{hit.title}</p>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{hit.summary}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

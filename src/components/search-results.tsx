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
        <h1 className="text-2xl font-semibold text-white">搜索</h1>
        <p className="mt-2 text-sm text-[#8f98a0]">
          {q ? `“${q}” 找到 ${hits.length} 条结果` : "在顶部搜索移植、汉化、机型或视频标题。"}
        </p>
      </div>
      {q && hits.length === 0 ? (
        <div className="border border-dashed border-[#2a475e] px-4 py-12 text-center text-sm text-[#8f98a0]">
          没有找到相关条目。可以换个游戏名、汉化组或机型再试。
        </div>
      ) : (
        <div className="divide-y divide-[#2a475e] bg-[#16202d]">
          {hits.map((hit) => (
            <Link key={`${hit.kind}-${hit.href}`} href={hit.href} className="block px-4 py-3 hover:bg-[#2a475e]">
              <p className="text-xs text-[#66c0f4]">{hit.kind}</p>
              <p className="mt-1 font-medium text-white">{hit.title}</p>
              <p className="mt-1 line-clamp-2 text-sm text-[#8f98a0]">{hit.summary}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

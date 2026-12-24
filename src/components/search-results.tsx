"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CoverImage } from "@/components/cover-image";
import {
  deviceCover,
  getDevice,
  getHansEntry,
  getPort,
  hansCover,
  hansForGroup,
  portCover,
  searchCatalog,
  videoCover,
} from "@/data/catalog";
import { openBilibiliSearch } from "@/lib/toy";

function hitCover(href: string) {
  if (href.startsWith("/ports/")) {
    const port = getPort(href.slice("/ports/".length));
    return port ? portCover(port) : undefined;
  }
  if (href.startsWith("/hans/")) {
    const entry = getHansEntry(href.slice("/hans/".length));
    return entry ? hansCover(entry) : undefined;
  }
  if (href.startsWith("/groups/")) {
    const first = hansForGroup(href.slice("/groups/".length))[0];
    return first ? hansCover(first) : undefined;
  }
  if (href.startsWith("/devices/")) {
    const device = getDevice(href.slice("/devices/".length));
    return device ? deviceCover(device) : undefined;
  }
  if (href.startsWith("/videos/")) {
    return videoCover(href.slice("/videos/".length));
  }
  return undefined;
}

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
        {q ? (
          <button
            type="button"
            className="mt-3 rounded-md border border-border px-3 py-1.5 text-sm text-foreground hover:border-primary/40"
            onClick={async () => {
              const jumped = await openBilibiliSearch(q);
              if (!jumped) {
                window.open(`https://search.bilibili.com/all?keyword=${encodeURIComponent(q)}`, "_blank", "noopener,noreferrer");
              }
            }}
          >
            在 B 站搜索这个词
          </button>
        ) : null}
      </div>
      {q && hits.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border px-4 py-12 text-center text-sm text-muted-foreground">
          没有找到相关条目。可以换个游戏名、汉化组或机型再试。
        </div>
      ) : (
        <div className="panel divide-y divide-border">
          {hits.map((hit) => (
            <Link key={`${hit.kind}-${hit.href}`} href={hit.href} className="flex gap-3 px-4 py-3 hover:bg-secondary">
              <div className="relative hidden h-16 w-28 shrink-0 overflow-hidden rounded-md bg-secondary sm:block">
                <CoverImage src={hitCover(hit.href)} alt="" className="h-full w-full object-cover" />
              </div>
              <div>
                <p className="text-xs text-primary">{hit.kind}</p>
                <p className="mt-1 font-medium text-foreground">{hit.title}</p>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{hit.summary}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

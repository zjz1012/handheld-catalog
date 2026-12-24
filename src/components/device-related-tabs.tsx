"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Capsule } from "@/components/capsule";
import { Empty, Pager } from "@/components/browse-ports";
import { Input } from "@/components/ui/input";
import { hansCover, portCover, type HansEntry, type PortEntry } from "@/data/catalog";

const PAGE_SIZE = 12;

export function DeviceRelatedTabs({
  deviceSlug,
  ports,
  hans,
}: {
  deviceSlug: string;
  ports: PortEntry[];
  hans: HansEntry[];
}) {
  const [tab, setTab] = useState<"ports" | "hans">(ports.length > 0 ? "ports" : "hans");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const q = query.trim().toLowerCase();

  const filteredPorts = useMemo(() => {
    if (!q) return ports;
    return ports.filter((p) =>
      `${p.title} ${p.originalTitle} ${p.kind} ${p.porter}`.toLowerCase().includes(q),
    );
  }, [ports, q]);

  const filteredHans = useMemo(() => {
    if (!q) return hans;
    return hans.filter((h) =>
      `${h.title} ${h.kind} ${h.systems.join(" ")}`.toLowerCase().includes(q),
    );
  }, [hans, q]);

  const activeList = tab === "ports" ? filteredPorts : filteredHans;
  const pageCount = Math.max(1, Math.ceil(activeList.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * PAGE_SIZE;

  const visiblePorts = tab === "ports" ? filteredPorts.slice(start, start + PAGE_SIZE) : [];
  const visibleHans = tab === "hans" ? filteredHans.slice(start, start + PAGE_SIZE) : [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-md border border-border bg-card p-1">
          <button
            type="button"
            onClick={() => {
              setTab("ports");
              setPage(1);
            }}
            className={`rounded px-3 py-1.5 text-sm font-medium transition-colors ${
              tab === "ports" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            相关移植 ({ports.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("hans");
              setPage(1);
            }}
            className={`rounded px-3 py-1.5 text-sm font-medium transition-colors ${
              tab === "hans" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            相关汉化 ({hans.length})
          </button>
        </div>
        <Link
          href={tab === "ports" ? `/ports?device=${deviceSlug}` : `/hans?device=${deviceSlug}`}
          className="text-xs font-medium text-primary hover:text-foreground"
        >
          {tab === "ports" ? "去移植区高级筛选 →" : "去汉化组高级筛选 →"}
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
          placeholder={tab === "ports" ? "在当前机型的移植中搜索..." : "在当前机型的汉化中搜索..."}
          aria-label="在当前机型内搜索"
          className="h-9 max-w-xs rounded-md"
        />
        <p className="text-xs text-muted-foreground">
          共 {activeList.length} 条 · 第 {currentPage} / {pageCount} 页
        </p>
      </div>

      {activeList.length === 0 ? (
        <Empty text={q ? "没有找到匹配的条目，试试清空搜索词。" : "这台机型暂时没有挂载此类条目。"} />
      ) : tab === "ports" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {visiblePorts.map((port) => (
            <Capsule
              key={port.slug}
              href={`/ports/${port.slug}`}
              title={port.title}
              subtitle={port.kind}
              meta={port.status}
              mark={port.originalTitle}
              artKey={port.slug}
              coverUrl={portCover(port)}
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {visibleHans.map((entry) => (
            <Capsule
              key={entry.slug}
              href={`/hans/${entry.slug}`}
              title={entry.title}
              subtitle={entry.systems.join(" / ") || entry.kind}
              meta={entry.status}
              mark={entry.kind}
              artKey={entry.slug}
              coverUrl={hansCover(entry)}
            />
          ))}
        </div>
      )}

      <Pager page={currentPage} pageCount={pageCount} onPage={setPage} />
    </div>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Lock } from "lucide-react";
import { Capsule } from "@/components/capsule";
import { FollowUnlockHint } from "@/components/follow-unlock-banner";
import { useToyRuntime } from "@/components/toy-runtime";
import { Input } from "@/components/ui/input";
import {
  GAME_GENRES,
  devices,
  hansCover,
  hansEntries,
  portCover,
  ports,
} from "@/data/catalog";

const pageSize = 24;
type SourceTab = "全部" | "移植" | "汉化";
type StoreSort = "实测优先" | "最新更新" | "名称排序";

type UnifiedItem = {
  id: string;
  href: string;
  title: string;
  subtitle: string;
  source: "移植" | "汉化";
  status: string;
  systems: string[];
  deviceSlugs: string[];
  genres: string[];
  hasVideo: boolean;
  coverUrl?: string;
  artKey: string;
  updated: string;
  favKey: string;
  searchHay: string;
};

const unifiedCatalog: UnifiedItem[] = [
  ...ports.map((p) => ({
    id: `port:${p.slug}`,
    href: `/ports/${p.slug}`,
    title: p.title,
    subtitle: `移植 · ${p.systems[0] || p.kind}`,
    source: "移植" as const,
    status: p.status,
    systems: p.systems,
    deviceSlugs: p.deviceSlugs,
    genres: p.genres ?? ["其他佳作"],
    hasVideo: (p.videos?.length ?? 0) > 0,
    coverUrl: portCover(p),
    artKey: p.slug,
    updated: p.updated || "",
    favKey: `port:${p.slug}`,
    searchHay: `${p.title} ${p.originalTitle} ${p.summary} ${p.porter} ${p.systems.join(" ")} ${(p.genres ?? []).join(" ")}`.toLowerCase(),
  })),
  ...hansEntries.map((h) => ({
    id: `hans:${h.slug}`,
    href: `/hans/${h.slug}`,
    title: h.title,
    subtitle: `汉化 · ${h.systems[0] || h.kind}`,
    source: "汉化" as const,
    status: h.status,
    systems: h.systems,
    deviceSlugs: h.deviceSlugs,
    genres: h.genres ?? ["其他佳作"],
    hasVideo: (h.videos?.length ?? 0) > 0,
    coverUrl: hansCover(h),
    artKey: h.slug,
    updated: h.updated || "",
    favKey: `hans:${h.slug}`,
    searchHay: `${h.title} ${h.summary} ${h.systems.join(" ")} ${(h.genres ?? []).join(" ")}`.toLowerCase(),
  })),
];

export function BrowseGames() {
  const { unlocked, myDevices, favorites } = useToyRuntime();
  const searchParams = useSearchParams();
  const genreParam = searchParams.get("genre") || "全部";
  const sourceParam = (searchParams.get("source") as SourceTab) || "全部";

  const [genre, setGenre] = useState<string>(genreParam);
  const [source, setSource] = useState<SourceTab>(
    sourceParam === "移植" || sourceParam === "汉化" ? sourceParam : "全部",
  );
  const [deviceFilter, setDeviceFilter] = useState("全部");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<StoreSort>("实测优先");
  const [onlyMyDevices, setOnlyMyDevices] = useState(false);
  const [onlyWithVideo, setOnlyWithVideo] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [showLockTip, setShowLockTip] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setGenre(genreParam);
    setPage(1);
  }, [genreParam]);

  const genreCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of unifiedCatalog) {
      if (source !== "全部" && item.source !== source) continue;
      for (const g of item.genres) {
        map.set(g, (map.get(g) || 0) + 1);
      }
    }
    return map;
  }, [source]);

  const filtered = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matched = unifiedCatalog.filter((item) => {
      if (source !== "全部" && item.source !== source) return false;
      if (genre !== "全部" && !item.genres.includes(genre)) return false;
      if (deviceFilter !== "全部" && !item.deviceSlugs.includes(deviceFilter)) return false;
      if (onlyMyDevices && myDevices.length > 0 && !item.deviceSlugs.some((s) => myDevices.includes(s))) {
        return false;
      }
      if (onlyWithVideo && !item.hasVideo) return false;
      if (onlyFavorites && !favorites.includes(item.favKey)) return false;
      if (terms.length > 0 && !terms.every((t) => item.searchHay.includes(t))) return false;
      return true;
    });

    return matched.sort((a, b) => {
      if (sortBy === "最新更新") return b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title);
      if (sortBy === "名称排序") return a.title.localeCompare(b.title);
      const scoreA = (a.coverUrl ? 4 : 0) + (a.hasVideo ? 2 : 0);
      const scoreB = (b.coverUrl ? 4 : 0) + (b.hasVideo ? 2 : 0);
      if (scoreB !== scoreA) return scoreB - scoreA;
      return b.updated.localeCompare(a.updated);
    });
  }, [source, genre, deviceFilter, query, sortBy, onlyMyDevices, onlyWithVideo, onlyFavorites, myDevices, favorites]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const pageItems = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  function togglePremium(setter: (fn: (prev: boolean) => boolean) => void) {
    if (!unlocked) {
      setShowLockTip(true);
      return;
    }
    setter((prev) => !prev);
    setPage(1);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-primary">按游戏类型逛 · Steam 风格商店</p>
          <h1 className="mt-1 text-2xl font-semibold text-foreground">
            {genre === "全部" ? "全部游戏库" : genre}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            合并浏览移植与汉化作品，共匹配 {filtered.length} 条记录
          </p>
        </div>
        <div className="inline-flex self-start rounded-lg border border-border bg-card p-1 text-xs">
          {(["全部", "移植", "汉化"] as SourceTab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setSource(tab);
                setPage(1);
              }}
              className={`rounded-md px-3 py-1.5 font-medium transition ${
                source === tab
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Horizontal Steam Genre Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => {
            setGenre("全部");
            setPage(1);
          }}
          className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
            genre === "全部"
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
          }`}
        >
          全部类型
        </button>
        {GAME_GENRES.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => {
              setGenre(g);
              setPage(1);
            }}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
              genre === g
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
            }`}
          >
            {g} <span className="opacity-75">({genreCounts.get(g) || 0})</span>
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="panel space-y-3 p-3.5">
        <div className="grid gap-2.5 sm:grid-cols-3">
          <Input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="在当前类型中搜游戏名、平台或 UP 主..."
            className="h-9 bg-secondary/60 text-sm"
          />
          <select
            value={deviceFilter}
            onChange={(e) => {
              setDeviceFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-md border border-input bg-secondary/60 px-3 text-sm text-foreground"
          >
            <option value="全部">全部机型（{devices.length} 款）</option>
            {devices.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as StoreSort)}
            className="h-9 rounded-md border border-input bg-secondary/60 px-3 text-sm text-foreground"
          >
            <option value="实测优先">排序：实测与封面优先</option>
            <option value="最新更新">排序：最新更新</option>
            <option value="名称排序">排序：名称排序</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <button
            type="button"
            onClick={() => togglePremium(setOnlyMyDevices)}
            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 ${
              onlyMyDevices
                ? "border-primary bg-primary/15 text-primary"
                : "border-border bg-secondary/40 text-muted-foreground hover:text-foreground"
            }`}
          >
            {!unlocked && <Lock className="size-3" />}
            只看我的掌机能玩
          </button>
          <button
            type="button"
            onClick={() => togglePremium(setOnlyWithVideo)}
            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 ${
              onlyWithVideo
                ? "border-primary bg-primary/15 text-primary"
                : "border-border bg-secondary/40 text-muted-foreground hover:text-foreground"
            }`}
          >
            {!unlocked && <Lock className="size-3" />}
            仅看已挂 B 站实测视频
          </button>
          <button
            type="button"
            onClick={() => togglePremium(setOnlyFavorites)}
            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 ${
              onlyFavorites
                ? "border-primary bg-primary/15 text-primary"
                : "border-border bg-secondary/40 text-muted-foreground hover:text-foreground"
            }`}
          >
            {!unlocked && <Lock className="size-3" />}
            仅看我的收藏
          </button>
        </div>
        {showLockTip && !unlocked ? <FollowUnlockHint featureName="我的掌机筛选、收藏夹与实测过滤" /> : null}
      </div>

      {/* Results Grid */}
      {pageItems.length === 0 ? (
        <div className="panel p-8 text-center text-sm text-muted-foreground">
          当前筛选条件下没有找到匹配作品，试试切换游戏类型或清空关键词。
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {pageItems.map((item) => (
            <Capsule
              key={item.id}
              href={item.href}
              title={item.title}
              subtitle={item.subtitle}
              meta={item.status}
              mark={item.genres[0]}
              artKey={item.artKey}
              coverUrl={item.coverUrl}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pageCount > 1 ? (
        <div className="flex items-center justify-between pt-2 text-xs text-muted-foreground">
          <span>
            第 {safePage} / {pageCount} 页（共 {filtered.length} 条）
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => {
                setPage(Math.max(1, safePage - 1));
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="rounded-md border border-border bg-card px-3 py-1.5 text-foreground disabled:opacity-40"
            >
              上一页
            </button>
            <button
              type="button"
              disabled={safePage >= pageCount}
              onClick={() => {
                setPage(Math.min(pageCount, safePage + 1));
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="rounded-md border border-border bg-card px-3 py-1.5 text-foreground disabled:opacity-40"
            >
              下一页
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

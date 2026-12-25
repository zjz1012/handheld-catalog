"use client";

import Link from "next/link";
import { useState } from "react";
import { ExternalLink, Play, Tv } from "lucide-react";
import { CoverImage } from "@/components/cover-image";
import { StatusBadge } from "@/components/status-badge";
import { getDevice, type HansStatus, type PortStatus } from "@/data/catalog";
import { openBilibiliVideo } from "@/lib/toy";

export type SteamListItem = {
  id: string;
  href: string;
  title: string;
  subtitle?: string;
  sourceBadge: string;
  status: PortStatus | HansStatus;
  genres: string[];
  systems: string[];
  deviceSlugs: string[];
  summary: string;
  updated: string;
  coverUrl?: string;
  videoCount: number;
  bvid?: string;
  videoTitle?: string;
  videoAuthor?: string;
};

export function SteamGameList({
  items,
  emptyText = "没有找到符合条件的作品。",
}: {
  items: SteamListItem[];
  emptyText?: string;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <div className="panel p-8 text-center text-sm text-muted-foreground">
        {emptyText}
      </div>
    );
  }

  const active = items.find((item) => item.id === hoveredId) ?? items[0];
  const deviceNames = active.deviceSlugs
    .map((slug) => getDevice(slug)?.name)
    .filter((name): name is string => Boolean(name));

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_310px] xl:grid-cols-[minmax(0,1fr)_340px]">
      {/* Left: High-density Steam-style rows */}
      <div className="space-y-1.5">
        {items.map((item) => {
          const isActive = item.id === active.id;
          return (
            <Link
              key={item.id}
              href={item.href}
              onMouseEnter={() => setHoveredId(item.id)}
              onFocus={() => setHoveredId(item.id)}
              className={`group flex items-center gap-3 rounded-lg border p-2 transition ${
                isActive
                  ? "border-primary/70 bg-primary/12 shadow-sm"
                  : "border-border/75 bg-card/90 hover:border-primary/45 hover:bg-secondary/50"
              }`}
            >
              {/* Thumbnail */}
              <div className="relative h-[60px] w-[106px] shrink-0 overflow-hidden rounded-md border border-border/60 bg-secondary sm:h-[66px] sm:w-[118px]">
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/15 via-secondary to-background text-[10px] font-medium text-muted-foreground/70">
                  {item.systems[0] || item.sourceBadge}
                </div>
                <CoverImage
                  src={item.coverUrl}
                  alt={item.title}
                  className="relative h-full w-full object-cover"
                />
                {item.videoCount > 0 ? (
                  <span className="absolute bottom-1 right-1 inline-flex items-center gap-0.5 rounded bg-black/75 px-1 py-0.5 text-[10px] font-medium text-white">
                    <Play className="size-2.5 fill-current" />
                    {item.videoCount}
                  </span>
                ) : null}
              </div>

              {/* Middle compact info */}
              <div className="min-w-0 flex-1 space-y-0.5">
                <p
                  className={`truncate text-sm font-semibold transition ${
                    isActive ? "text-primary" : "text-foreground group-hover:text-primary"
                  }`}
                >
                  {item.title}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {item.genres.join(" · ")}
                  {item.systems.length > 0 ? ` · ${item.systems.slice(0, 2).join(" / ")}` : ""}
                </p>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-muted-foreground/85">
                  {item.updated ? <span>更新于 {item.updated}</span> : null}
                  {item.videoAuthor ? <span className="truncate">UP：{item.videoAuthor}</span> : null}
                </div>
              </div>

              {/* Right badges */}
              <div className="hidden shrink-0 flex-col items-end gap-1 sm:flex">
                <StatusBadge status={item.status} />
                <span className="rounded bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                  {item.sourceBadge}
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Right: Sticky Steam-style Hover Preview Pane (Desktop) */}
      <aside className="sticky top-20 hidden rounded-xl border border-primary/35 bg-card p-4 shadow-lg lg:block">
        <div className="space-y-3.5">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base font-semibold leading-snug text-foreground">
                {active.title}
              </h3>
              <span className="shrink-0 rounded bg-primary/15 px-2 py-0.5 text-[11px] font-medium text-primary">
                {active.sourceBadge}
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <StatusBadge status={active.status} />
              {active.genres.map((g) => (
                <span
                  key={g}
                  className="rounded border border-border bg-secondary/70 px-1.5 py-0.5 text-[11px] text-foreground/85"
                >
                  {g}
                </span>
              ))}
            </div>
          </div>

          {/* Large 16:9 Cover Preview */}
          <Link
            href={active.href}
            className="relative block aspect-video w-full overflow-hidden rounded-lg border border-border bg-secondary"
          >
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/15 via-secondary to-background text-xs text-muted-foreground">
              {active.systems.join(" / ") || active.sourceBadge}
            </div>
            <CoverImage
              key={active.id}
              src={active.coverUrl}
              alt={active.title}
              className="relative h-full w-full object-cover"
            />
          </Link>

          {/* Summary */}
          <p className="line-clamp-3 text-xs leading-5 text-muted-foreground">
            {active.summary}
          </p>

          {/* Video snippet */}
          {active.videoTitle ? (
            <div className="rounded-lg border border-border/80 bg-secondary/45 p-2.5 text-xs">
              <div className="flex items-center gap-1.5 font-medium text-foreground">
                <Tv className="size-3.5 shrink-0 text-primary" />
                <span className="truncate">关联 B 站实测视频</span>
              </div>
              <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-muted-foreground">
                {active.videoTitle}
              </p>
              {active.videoAuthor ? (
                <p className="mt-1 text-[11px] text-primary/90">作者：{active.videoAuthor}</p>
              ) : null}
            </div>
          ) : null}

          {/* Compatible devices */}
          {deviceNames.length > 0 ? (
            <div className="space-y-1.5">
              <p className="text-[11px] font-medium text-muted-foreground">适配机型</p>
              <div className="flex flex-wrap gap-1">
                {deviceNames.slice(0, 6).map((name) => (
                  <span
                    key={name}
                    className="rounded bg-secondary/80 px-1.5 py-0.5 text-[11px] text-foreground/85"
                  >
                    {name}
                  </span>
                ))}
                {deviceNames.length > 6 ? (
                  <span className="rounded bg-secondary/50 px-1.5 py-0.5 text-[11px] text-muted-foreground">
                    +{deviceNames.length - 6} 台
                  </span>
                ) : null}
              </div>
            </div>
          ) : null}

          {/* Direct Actions */}
          <div className="flex items-center gap-2 pt-1">
            <Link
              href={active.href}
              className="inline-flex flex-1 items-center justify-center rounded-md bg-primary px-3 py-2 text-xs font-medium text-primary-foreground transition hover:bg-primary/90"
            >
              进入详情页 →
            </Link>
            {active.bvid ? (
              <button
                type="button"
                onClick={() => openBilibiliVideo(active.bvid!, `https://www.bilibili.com/video/${active.bvid!}/`)}
                className="inline-flex items-center justify-center gap-1 rounded-md border border-border bg-secondary px-2.5 py-2 text-xs font-medium text-foreground transition hover:border-primary/50 hover:text-primary"
                title="前往 B 站原视频"
              >
                <ExternalLink className="size-3.5" />
                看视频
              </button>
            ) : null}
          </div>
        </div>
      </aside>
    </div>
  );
}

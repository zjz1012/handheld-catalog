"use client";

import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Lock } from "lucide-react";
import { FollowUnlockHint } from "@/components/follow-unlock-banner";
import { SteamGameList } from "@/components/steam-game-list";
import { useToyRuntime } from "@/components/toy-runtime";
import { Input } from "@/components/ui/input";
import { GAME_GENRES, devices, portCover, ports, type OsFamily, type PortEntry, type PortStatus } from "@/data/catalog";

const statuses: Array<PortStatus | "全部"> = ["全部", "实测可玩", "官方收录", "需调优"];
const pageSize = 30;
type PortSort = "实测优先" | "最新更新" | "名称排序";

export function BrowsePorts() {
  const { unlocked, myDevices, favorites } = useToyRuntime();
  const searchParams = useSearchParams();
  const deviceParam = searchParams.get("device") || "全部";
  const [query, setQuery] = useState("");
  const [os, setOs] = useState<OsFamily | "全部">("全部");
  const [deviceFilter, setDeviceFilter] = useState(deviceParam);
  const [dual, setDual] = useState<"全部" | "双屏" | "单屏">("全部");
  const [status, setStatus] = useState<PortStatus | "全部">("全部");
  const [kind, setKind] = useState<PortEntry["kind"] | "全部">("全部");
  const [genre, setGenre] = useState<string>("全部");
  const [sortBy, setSortBy] = useState<PortSort>("实测优先");
  const [onlyMyDevices, setOnlyMyDevices] = useState(false);
  const [onlyWithVideo, setOnlyWithVideo] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [showLockTip, setShowLockTip] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setDeviceFilter(deviceParam);
    setPage(1);
  }, [deviceParam]);

  const filtered = useMemo(() => {
    const matched = ports.filter((port) => {
      const hay = `${port.title} ${port.originalTitle} ${port.summary} ${port.porter}`.toLowerCase();
      const matchQuery = hay.includes(query.trim().toLowerCase());
      const matchOs =
        os === "全部" ||
        port.deviceSlugs.some((slug) => devices.find((device) => device.slug === slug)?.os.includes(os));
      const matchDevice = deviceFilter === "全部" || port.deviceSlugs.includes(deviceFilter);
      const matchDual =
        dual === "全部" || (dual === "双屏" ? port.dualScreenRelevant : !port.dualScreenRelevant);
      const matchStatus = status === "全部" || port.status === status;
      const matchKind = kind === "全部" || port.kind === kind;
      const matchGenre = genre === "全部" || (port.genres ?? ["其他佳作"]).includes(genre);
      const matchMyDevice =
        !onlyMyDevices ||
        myDevices.length === 0 ||
        port.deviceSlugs.some((slug) => myDevices.includes(slug));
      const matchVideo = !onlyWithVideo || (port.videos && port.videos.length > 0);
      const matchFav = !onlyFavorites || favorites.includes(`port:${port.slug}`);
      return (
        matchQuery &&
        matchOs &&
        matchDevice &&
        matchDual &&
        matchStatus &&
        matchKind &&
        matchGenre &&
        matchMyDevice &&
        matchVideo &&
        matchFav
      );
    });

    return matched.sort((a, b) => {
      if (sortBy === "最新更新") {
        return b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title);
      }
      if (sortBy === "名称排序") {
        return a.title.localeCompare(b.title);
      }
      const scoreA =
        (portCover(a) ? 4 : 0) +
        (a.videos.length > 0 ? 2 : 0) +
        (a.status === "实测可玩" ? 1 : 0);
      const scoreB =
        (portCover(b) ? 4 : 0) +
        (b.videos.length > 0 ? 2 : 0) +
        (b.status === "实测可玩" ? 1 : 0);
      if (scoreB !== scoreA) return scoreB - scoreA;
      return b.updated.localeCompare(a.updated);
    });
  }, [query, os, deviceFilter, dual, status, kind, genre, sortBy, onlyMyDevices, onlyWithVideo, onlyFavorites, myDevices, favorites]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
      <FilterAside>
        <div className="space-y-5">
        <FilterBlock title="搜索">
          <Input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="游戏名、移植者"
            aria-label="搜索移植区"
            className="rounded-md"
          />
        </FilterBlock>
        <FilterBlock title="排序">
          <FilterSelect
            value={sortBy}
            onChange={(value) => {
              setSortBy(value as PortSort);
              setPage(1);
            }}
            options={["实测优先", "最新更新", "名称排序"]}
          />
        </FilterBlock>
        <FilterBlock title="适配机型">
          <FilterSelect
            value={deviceFilter}
            onChange={(value) => {
              setDeviceFilter(value);
              setPage(1);
            }}
            options={[
              { value: "全部", label: "全部机型" },
              ...devices.map((d) => ({ value: d.slug, label: d.name })),
            ]}
          />
        </FilterBlock>
        <FilterBlock title="移植路径">
          <FilterSelect
            value={kind}
            onChange={(value) => {
              setKind(value as PortEntry["kind"] | "全部");
              setPage(1);
            }}
            options={["全部", "PortMaster 移植", "开源引擎移植", "安卓原生移植", "双屏模拟适配"]}
          />
        </FilterBlock>
        <FilterBlock title="系统">
          <FilterSelect
            value={os}
            onChange={(value) => {
              setOs(value as OsFamily | "全部");
              setPage(1);
            }}
            options={["全部", "Linux", "Android", "Windows", "SteamOS", "原厂系统"]}
          />
        </FilterBlock>
        <FilterBlock title="屏幕">
          <FilterSelect
            value={dual}
            onChange={(value) => {
              setDual(value as "全部" | "双屏" | "单屏");
              setPage(1);
            }}
            options={["全部", "双屏", "单屏"]}
          />
        </FilterBlock>
        <FilterBlock title="移植状态">
          <div className="flex flex-wrap gap-2">
            {statuses.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setStatus(item);
                  setPage(1);
                }}
                className={`rounded-md px-2.5 py-1 text-xs ${
                  status === item ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </FilterBlock>
        <FilterBlock title="游戏类型">
          <FilterSelect
            value={genre}
            onChange={(value) => {
              setGenre(value);
              setPage(1);
            }}
            options={[
              { value: "全部", label: "全部类型" },
              ...GAME_GENRES.map((g) => ({ value: g, label: g })),
            ]}
          />
        </FilterBlock>
        <FilterBlock title="进阶筛选（关注解锁）">
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                if (!unlocked) {
                  setShowLockTip(true);
                  return;
                }
                setOnlyMyDevices((v) => !v);
                setPage(1);
              }}
              className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs ${
                onlyMyDevices ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"
              }`}
            >
              <span>只看我的掌机能玩 ({myDevices.length})</span>
              {!unlocked ? <Lock className="size-3 shrink-0" /> : null}
            </button>
            <button
              type="button"
              onClick={() => {
                if (!unlocked) {
                  setShowLockTip(true);
                  return;
                }
                setOnlyWithVideo((v) => !v);
                setPage(1);
              }}
              className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs ${
                onlyWithVideo ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"
              }`}
            >
              <span>仅看已挂 B 站实测视频</span>
              {!unlocked ? <Lock className="size-3 shrink-0" /> : null}
            </button>
            <button
              type="button"
              onClick={() => {
                if (!unlocked) {
                  setShowLockTip(true);
                  return;
                }
                setOnlyFavorites((v) => !v);
                setPage(1);
              }}
              className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs ${
                onlyFavorites ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"
              }`}
            >
              <span>仅看我的收藏</span>
              {!unlocked ? <Lock className="size-3 shrink-0" /> : null}
            </button>
            {onlyMyDevices && myDevices.length === 0 ? (
              <p className="text-[11px] text-muted-foreground">请先到「机型库」勾选你手头的掌机</p>
            ) : null}
            {showLockTip && !unlocked ? <FollowUnlockHint featureName="我的掌机筛选、收藏夹与实测过滤" /> : null}
          </div>
        </FilterBlock>
        </div>
      </FilterAside>
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="section-title text-2xl text-foreground">移植区</h1>
          <p className="text-sm text-muted-foreground">{filtered.length} 条结果</p>
        </div>
        <SteamGameList
          items={visible.map((port) => ({
            id: `port:${port.slug}`,
            href: `/ports/${port.slug}`,
            title: port.title,
            sourceBadge: port.kind,
            status: port.status,
            genres: port.genres ?? ["其他佳作"],
            systems: port.systems,
            deviceSlugs: port.deviceSlugs,
            summary: port.summary,
            updated: port.updated,
            coverUrl: portCover(port),
            videoCount: port.videos.length,
            bvid: port.videos[0]?.bvid,
            videoTitle: port.videos[0]?.title,
            videoAuthor: port.videos[0]?.author || port.porter,
          }))}
          emptyText="没有符合当前筛选的移植条目。可以清空搜索，或改回“全部”。"
        />
        <Pager page={currentPage} pageCount={pageCount} onPage={setPage} />
      </section>
    </div>
  );
}

export function FilterAside({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button
        type="button"
        className="mb-3 flex min-h-11 w-full items-center justify-between rounded-md border border-border bg-card px-3 text-sm text-foreground lg:hidden"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
      >
        筛选
        <span className="text-muted-foreground">{open ? "收起" : "展开"}</span>
      </button>
      <aside className={`panel space-y-5 p-4 ${open ? "block" : "hidden"} lg:block`}>{children}</aside>
    </div>
  );
}

export function FilterBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-foreground">{title}</p>
      {children}
    </div>
  );
}

export function FilterSelect({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: Array<string | { value: string; label: string }>;
}) {
  return (
    <select
      className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm text-foreground"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      {options.map((option) => {
        const item = typeof option === "string" ? { value: option, label: option } : option;
        return (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        );
      })}
    </select>
  );
}

export function Pager({
  page,
  pageCount,
  onPage,
}: {
  page: number;
  pageCount: number;
  onPage: (page: number) => void;
}) {
  if (pageCount <= 1) return null;
  return (
    <div className="flex items-center justify-between gap-3">
      <button
        type="button"
        className="rounded-md border border-border px-3 py-1.5 text-sm text-foreground disabled:opacity-40"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
      >
        上一页
      </button>
      <p className="text-sm text-muted-foreground">
        第 {page} / {pageCount} 页
      </p>
      <button
        type="button"
        className="rounded-md border border-border px-3 py-1.5 text-sm text-foreground disabled:opacity-40"
        disabled={page >= pageCount}
        onClick={() => onPage(page + 1)}
      >
        下一页
      </button>
    </div>
  );
}

export function Empty({ text }: { text: string }) {
  return (
    <div className="rounded-lg border border-dashed border-border px-4 py-12 text-center text-sm text-muted-foreground">
      {text}
    </div>
  );
}

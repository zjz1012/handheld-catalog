"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Lock } from "lucide-react";
import { FilterAside, FilterBlock, FilterSelect, Pager } from "@/components/browse-ports";
import { FollowUnlockHint } from "@/components/follow-unlock-banner";
import { SteamGameList } from "@/components/steam-game-list";
import { useToyRuntime } from "@/components/toy-runtime";
import { Input } from "@/components/ui/input";
import { GAME_GENRES, devices, getHansGroup, hansCover, hansEntries, hansGroups, type HansKind, type HansStatus } from "@/data/catalog";

const platformOptions = [
  "全部",
  "PSP",
  "PS2",
  "FC",
  "NDS",
  "SFC",
  "GBA",
  "Switch",
  "3DS",
  "PSV",
  "PS1",
  "MD",
  "GBC",
  "DC",
  "GB",
  "街机",
];

type HansSort = "实测优先" | "最新更新" | "名称排序";

export function BrowseHans() {
  const { unlocked, myDevices, favorites } = useToyRuntime();
  const searchParams = useSearchParams();
  const deviceParam = searchParams.get("device") || "全部";
  const [query, setQuery] = useState("");
  const [platform, setPlatform] = useState("全部");
  const [deviceFilter, setDeviceFilter] = useState(deviceParam);
  const [kind, setKind] = useState<HansKind | "全部">("全部");
  const [status, setStatus] = useState<HansStatus | "全部">("全部");
  const [dual, setDual] = useState<"全部" | "双屏" | "单屏">("全部");
  const [group, setGroup] = useState("全部");
  const [genre, setGenre] = useState("全部");
  const [sortBy, setSortBy] = useState<HansSort>("实测优先");
  const [onlyMyDevices, setOnlyMyDevices] = useState(false);
  const [onlyWithVideo, setOnlyWithVideo] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [showLockTip, setShowLockTip] = useState(false);
  const [page, setPage] = useState(1);
  const [groupsOpen, setGroupsOpen] = useState(false);

  useEffect(() => {
    setDeviceFilter(deviceParam);
    setPage(1);
  }, [deviceParam]);

  const filtered = useMemo(() => {
    const matched = hansEntries.filter((entry) => {
      const groupInfo = getHansGroup(entry.groupSlug);
      const hay = `${entry.title} ${entry.summary} ${groupInfo?.name ?? ""}`.toLowerCase();
      const matchQuery = hay.includes(query.trim().toLowerCase());
      const matchPlatform = platform === "全部" || entry.systems.includes(platform);
      const matchDevice = deviceFilter === "全部" || entry.deviceSlugs.includes(deviceFilter);
      const matchKind = kind === "全部" || entry.kind === kind;
      const matchStatus = status === "全部" || entry.status === status;
      const matchDual =
        dual === "全部" || (dual === "双屏" ? entry.dualScreenRelevant : !entry.dualScreenRelevant);
      const matchGroup = group === "全部" || entry.groupSlug === group;
      const matchGenre = genre === "全部" || (entry.genres ?? ["其他佳作"]).includes(genre);
      const matchMyDevice =
        !onlyMyDevices ||
        myDevices.length === 0 ||
        entry.deviceSlugs.some((slug) => myDevices.includes(slug));
      const matchVideo = !onlyWithVideo || (entry.videos && entry.videos.length > 0);
      const matchFav = !onlyFavorites || favorites.includes(`hans:${entry.slug}`);
      return (
        matchQuery &&
        matchPlatform &&
        matchDevice &&
        matchKind &&
        matchStatus &&
        matchDual &&
        matchGroup &&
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
        (hansCover(a) ? 4 : 0) +
        (a.videos.length > 0 ? 2 : 0) +
        (a.status === "已发布" ? 1 : 0);
      const scoreB =
        (hansCover(b) ? 4 : 0) +
        (b.videos.length > 0 ? 2 : 0) +
        (b.status === "已发布" ? 1 : 0);
      if (scoreB !== scoreA) return scoreB - scoreA;
      return b.updated.localeCompare(a.updated);
    });
  }, [query, platform, deviceFilter, kind, status, dual, group, genre, sortBy, onlyMyDevices, onlyWithVideo, onlyFavorites, myDevices, favorites]);

  const pageSize = 30;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="space-y-5">
      <section className="panel space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="section-title text-xl text-foreground">汉化组与汉化作品</h1>
            <p className="mt-0.5 text-xs text-muted-foreground">
              下方共有 {hansEntries.length} 条汉化作品，可按平台、组别和状态筛选；点击组名可查看该组专题页。
            </p>
          </div>
          <button
            type="button"
            className="rounded-md border border-border bg-secondary px-2.5 py-1 text-xs font-medium text-foreground hover:border-primary/40 hover:text-primary"
            onClick={() => setGroupsOpen((value) => !value)}
            aria-expanded={groupsOpen}
          >
            {groupsOpen ? "收起组别列表" : `展开全部 ${hansGroups.length} 个组别`}
          </button>
        </div>
        <div className={`flex flex-wrap gap-2 ${groupsOpen ? "" : "max-h-10 overflow-hidden"}`}>
          {hansGroups.map((item) => (
            <Link
              key={item.slug}
              href={`/groups/${item.slug}`}
              className="inline-flex h-8 items-center whitespace-nowrap rounded-md border border-border bg-background px-2.5 text-xs text-foreground transition-colors hover:border-primary/50 hover:text-primary"
            >
              {item.name}
            </Link>
          ))}
        </div>
      </section>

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
              placeholder="作品名或汉化组"
              aria-label="搜索汉化组"
              className="rounded-md"
            />
          </FilterBlock>
          <FilterBlock title="排序">
            <FilterSelect
              value={sortBy}
              onChange={(value) => {
                setSortBy(value as HansSort);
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
          <FilterBlock title="平台">
            <FilterSelect
              value={platform}
              onChange={(value) => {
                setPlatform(value);
                setPage(1);
              }}
              options={platformOptions}
            />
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
          <FilterBlock title="组别">
            <FilterSelect
              value={group}
              onChange={(value) => {
                setGroup(value);
                setPage(1);
              }}
              options={[
                { value: "全部", label: "全部" },
                ...hansGroups.map((item) => ({ value: item.slug, label: item.name })),
              ]}
            />
          </FilterBlock>
          <FilterBlock title="类型">
            <FilterSelect
              value={kind}
              onChange={(value) => {
                setKind(value as HansKind | "全部");
                setPage(1);
              }}
              options={["全部", "游戏汉化", "系统汉化", "汉化工具"]}
            />
          </FilterBlock>
          <FilterBlock title="状态">
            <FilterSelect
              value={status}
              onChange={(value) => {
                setStatus(value as HansStatus | "全部");
                setPage(1);
              }}
              options={["全部", "已发布", "更新维护", "测试中"]}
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
            <h2 className="section-title text-foreground">汉化作品</h2>
            <p className="text-sm text-muted-foreground">{filtered.length} 条结果</p>
          </div>
          <SteamGameList
            items={visible.map((entry) => ({
              id: `hans:${entry.slug}`,
              href: `/hans/${entry.slug}`,
              title: entry.title,
              sourceBadge: getHansGroup(entry.groupSlug)?.name ?? entry.kind,
              status: entry.status,
              genres: entry.genres ?? ["其他佳作"],
              systems: entry.systems,
              deviceSlugs: entry.deviceSlugs,
              summary: entry.summary,
              updated: entry.updated,
              coverUrl: hansCover(entry),
              videoCount: entry.videos.length,
              bvid: entry.videos[0]?.bvid,
              videoTitle: entry.videos[0]?.title,
              videoAuthor: entry.videos[0]?.author,
            }))}
            emptyText="没有符合当前筛选的汉化条目。"
          />
          <Pager page={currentPage} pageCount={pageCount} onPage={setPage} />
        </section>
      </div>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { Check, GitCompareArrows, Lock, Plus, X } from "lucide-react";
import { Capsule } from "@/components/capsule";
import { Empty, FilterAside, FilterBlock, FilterSelect, Pager } from "@/components/browse-ports";
import { FollowUnlockHint } from "@/components/follow-unlock-banner";
import { useToyRuntime } from "@/components/toy-runtime";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { deviceCover, devices, hansEntries, ports, type DeviceKind, type OsFamily } from "@/data/catalog";

export function BrowseDevices() {
  const { unlocked, myDevices, toggleMyDevice } = useToyRuntime();
  const [query, setQuery] = useState("");
  const [os, setOs] = useState<OsFamily | "全部">("全部");
  const [dual, setDual] = useState<"全部" | "双屏" | "单屏">("全部");
  const [kind, setKind] = useState<DeviceKind | "全部">("全部");
  const [onlyMine, setOnlyMine] = useState(false);
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [showLockTip, setShowLockTip] = useState(false);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return devices.filter((device) => {
      const hay = `${device.name} ${device.brand} ${device.chip} ${device.summary}`.toLowerCase();
      const matchQuery = hay.includes(query.trim().toLowerCase());
      const matchOs = os === "全部" || device.os.includes(os);
      const matchDual =
        dual === "全部" || (dual === "双屏" ? device.dualScreen : !device.dualScreen);
      const matchKind = kind === "全部" || device.group === kind;
      const matchMine = !onlyMine || myDevices.includes(device.slug);
      return matchQuery && matchOs && matchDual && matchKind && matchMine;
    });
  }, [query, os, dual, kind, onlyMine, myDevices]);

  const compareDevices = useMemo(
    () =>
      compareSlugs
        .map((slug) => devices.find((d) => d.slug === slug))
        .filter((d): d is NonNullable<typeof d> => Boolean(d))
        .map((device) => ({
          device,
          portCount: ports.filter((p) => p.deviceSlugs.includes(device.slug)).length,
          hansCount: hansEntries.filter((h) => h.deviceSlugs.includes(device.slug)).length,
        })),
    [compareSlugs],
  );

  function onToggleCompare(slug: string) {
    if (!unlocked) {
      setShowLockTip(true);
      return;
    }
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((item) => item !== slug);
      if (prev.length >= 3) return [...prev.slice(1), slug];
      return [...prev, slug];
    });
  }

  function onToggleOwn(slug: string) {
    if (!unlocked) {
      setShowLockTip(true);
      return;
    }
    toggleMyDevice(slug);
  }

  const pageSize = 24;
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
              placeholder="机型、芯片、品牌"
              aria-label="搜索机型库"
              className="rounded-md"
            />
          </FilterBlock>
          <FilterBlock title="类型">
            <FilterSelect
              value={kind}
              onChange={(value) => {
                setKind(value as DeviceKind | "全部");
                setPage(1);
              }}
              options={[
                { value: "全部", label: "全部" },
                { value: "opensource", label: "开源掌机" },
                { value: "hardware", label: "游戏硬件" },
              ]}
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
          <FilterBlock title="我的掌机（关注解锁）">
            <button
              type="button"
              onClick={() => {
                if (!unlocked) {
                  setShowLockTip(true);
                  return;
                }
                setOnlyMine((v) => !v);
                setPage(1);
              }}
              className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs ${
                onlyMine ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"
              }`}
            >
              <span>只看我拥有的掌机 ({myDevices.length})</span>
              {!unlocked ? <Lock className="size-3 shrink-0" /> : null}
            </button>
          </FilterBlock>
        </div>
      </FilterAside>
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="section-title text-2xl text-foreground">机型库</h1>
          <div className="flex items-center gap-2">
            {compareSlugs.length > 0 ? (
              <Button
                type="button"
                size="sm"
                variant={compareOpen ? "default" : "outline"}
                onClick={() => setCompareOpen((v) => !v)}
              >
                <GitCompareArrows className="mr-1.5 size-3.5" />
                {compareOpen ? "收起对比" : `对比已选 (${compareSlugs.length}/3)`}
              </Button>
            ) : null}
            <p className="text-sm text-muted-foreground">{filtered.length} 台机型</p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          用来对照移植区和汉化组，可按系统、是否双屏筛选；勾选「我有这台」后可在移植区和汉化组一键过滤适配内容。
        </p>

        {showLockTip && !unlocked ? (
          <FollowUnlockHint featureName="我的掌机云同步与多机型对比" />
        ) : null}

        {compareOpen && compareDevices.length > 0 ? (
          <div className="panel space-y-3 p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">多机型同屏对比</h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="text-xs text-muted-foreground hover:text-foreground"
                  onClick={() => {
                    setCompareSlugs([]);
                    setCompareOpen(false);
                  }}
                >
                  清空
                </button>
                <button
                  type="button"
                  className="text-muted-foreground hover:text-foreground"
                  onClick={() => setCompareOpen(false)}
                  aria-label="关闭对比"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border">
                    <th className="py-2 pr-3 font-medium text-muted-foreground">参数</th>
                    {compareDevices.map(({ device }) => (
                      <th key={device.slug} className="px-3 py-2 font-semibold text-foreground">
                        {device.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  <tr>
                    <td className="py-2 pr-3 text-muted-foreground">品牌</td>
                    {compareDevices.map(({ device }) => (
                      <td key={device.slug} className="px-3 py-2">{device.brand}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 text-muted-foreground">芯片</td>
                    {compareDevices.map(({ device }) => (
                      <td key={device.slug} className="px-3 py-2">{device.chip || "—"}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 text-muted-foreground">系统</td>
                    {compareDevices.map(({ device }) => (
                      <td key={device.slug} className="px-3 py-2">{device.os.join(" / ")}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 text-muted-foreground">屏幕形态</td>
                    {compareDevices.map(({ device }) => (
                      <td key={device.slug} className="px-3 py-2">{device.dualScreen ? "双屏" : "单屏"}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 text-muted-foreground">关联移植条目</td>
                    {compareDevices.map(({ device, portCount }) => (
                      <td key={device.slug} className="px-3 py-2 font-medium text-primary">{portCount} 条</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 text-muted-foreground">关联汉化条目</td>
                    {compareDevices.map(({ device, hansCount }) => (
                      <td key={device.slug} className="px-3 py-2 font-medium text-primary">{hansCount} 条</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {filtered.length === 0 ? (
          <Empty text="没有符合筛选的机型。" />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((device) => {
              const owned = myDevices.includes(device.slug);
              const compared = compareSlugs.includes(device.slug);
              return (
                <div key={device.slug} className="space-y-1.5">
                  <Capsule
                    href={`/devices/${device.slug}`}
                    title={device.name}
                    subtitle={`${device.os.join(" / ")} · ${device.dualScreen ? "双屏" : "单屏"}`}
                    mark={device.brand}
                    artKey={device.slug}
                    coverUrl={deviceCover(device)}
                  />
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleOwn(device.slug)}
                      className={`inline-flex flex-1 items-center justify-center gap-1 rounded-md border px-2 py-1 text-xs ${
                        owned
                          ? "border-primary bg-primary/15 text-primary"
                          : "border-border bg-card text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {owned ? <Check className="size-3" /> : <Plus className="size-3" />}
                      {owned ? "我的掌机" : "我有这台"}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleCompare(device.slug)}
                      className={`inline-flex flex-1 items-center justify-center gap-1 rounded-md border px-2 py-1 text-xs ${
                        compared
                          ? "border-primary bg-primary/15 text-primary"
                          : "border-border bg-card text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <GitCompareArrows className="size-3" />
                      {compared ? "已选对比" : "加入对比"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <Pager page={currentPage} pageCount={pageCount} onPage={setPage} />
      </section>
    </div>
  );
}

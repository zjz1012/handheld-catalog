"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  getHansEntry,
  getHansGroup,
  getPort,
  hansEntries,
  ports,
} from "@/data/catalog";
import { HOME_LIMITS, type HomeConfig, type HomeRef } from "@/data/home";
import { clearLocalHomePicks } from "@/lib/home-picks-storage";
import { saveCloudHomePicks, writeLocalHomePicks } from "@/lib/home-picks";

type Hit = {
  kind: "port" | "hans";
  slug: string;
  title: string;
  meta: string;
};

function portHit(slug: string): Hit | null {
  const port = getPort(slug);
  if (!port) return null;
  return { kind: "port", slug, title: port.title, meta: `移植区 · ${port.kind}` };
}

function hansHit(slug: string): Hit | null {
  const entry = getHansEntry(slug);
  if (!entry) return null;
  const group = getHansGroup(entry.groupSlug);
  return { kind: "hans", slug, title: entry.title, meta: `汉化组 · ${group?.name ?? entry.kind}` };
}

function moveItem<T>(list: T[], index: number, offset: number) {
  const next = index + offset;
  if (next < 0 || next >= list.length) return list;
  const copy = list.slice();
  const [item] = copy.splice(index, 1);
  copy.splice(next, 0, item);
  return copy;
}

export function HomePicker({
  initialConfig,
  persist = "server",
  bakedConfig,
}: {
  initialConfig: HomeConfig;
  persist?: "server" | "toy";
  bakedConfig?: HomeConfig;
}) {
  const [config, setConfig] = useState(initialConfig);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const hits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const found: Hit[] = [];
    for (const port of ports) {
      const hay = `${port.title} ${port.originalTitle} ${port.porter}`.toLowerCase();
      if (!hay.includes(q)) continue;
      found.push({ kind: "port", slug: port.slug, title: port.title, meta: `移植区 · ${port.kind}` });
      if (found.length >= 20) return found;
    }
    for (const entry of hansEntries) {
      const group = getHansGroup(entry.groupSlug);
      const hay = `${entry.title} ${entry.summary} ${group?.name ?? ""}`.toLowerCase();
      if (!hay.includes(q)) continue;
      found.push({ kind: "hans", slug: entry.slug, title: entry.title, meta: `汉化组 · ${group?.name ?? entry.kind}` });
      if (found.length >= 20) return found;
    }
    return found;
  }, [query]);

  function addSpotlight(hit: Hit) {
    if (config.spotlight.some((item) => item.kind === hit.kind && item.slug === hit.slug)) {
      setMessage(`头图里已经有：${hit.title}`);
      return;
    }
    if (config.spotlight.length >= HOME_LIMITS.spotlight) {
      setMessage("头图已经有 3 条，先拿掉一条再放。");
      return;
    }
    const ref: HomeRef = { kind: hit.kind, slug: hit.slug };
    setConfig((current) => ({ ...current, spotlight: [...current.spotlight, ref] }));
    setMessage(`已放到头图：${hit.title}`);
  }

  function addPort(hit: Hit) {
    if (hit.kind !== "port") return;
    if (config.ports.includes(hit.slug)) {
      setMessage(`移植区精选里已经有：${hit.title}`);
      return;
    }
    if (config.ports.length >= HOME_LIMITS.ports) {
      setMessage("移植区精选已经有 8 条，先拿掉一条再加。");
      return;
    }
    setConfig((current) => ({ ...current, ports: [...current.ports, hit.slug] }));
    setMessage(`已加入移植区精选：${hit.title}`);
  }

  function addHans(hit: Hit) {
    if (hit.kind !== "hans") return;
    if (config.hans.includes(hit.slug)) {
      setMessage(`汉化组动态里已经有：${hit.title}`);
      return;
    }
    if (config.hans.length >= HOME_LIMITS.hans) {
      setMessage("汉化组动态已经有 8 条，先拿掉一条再加。");
      return;
    }
    setConfig((current) => ({ ...current, hans: [...current.hans, hit.slug] }));
    setMessage(`已加入汉化组动态：${hit.title}`);
  }

  async function save() {
    setSaving(true);
    setMessage("");
    try {
      if (persist === "toy") {
        writeLocalHomePicks(config);
        try {
          const cloud = await Promise.race([
            saveCloudHomePicks(config),
            new Promise<boolean>((resolve) => window.setTimeout(() => resolve(false), 2500)),
          ]);
          setMessage(cloud ? "首页选题已保存。回到首页就能看到。选好后告诉我，我来核对。" : "首页选题已保存在这次预览里。回到首页就能看到。选好后告诉我，我来核对。");
        } catch {
          setMessage("首页选题已保存在这次预览里。云存储这次没写上，不影响你继续选。选好后告诉我，我来核对。");
        }
        return;
      }
      const response = await fetch("/api/home", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(config),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        setMessage(payload.error || "保存失败");
        return;
      }
      setMessage("首页选题已保存。回到首页就能看到。");
    } catch {
      setMessage("保存失败，请稍后重试。");
    } finally {
      setSaving(false);
    }
  }

  async function copyPicks() {
    try {
      await navigator.clipboard.writeText(`${JSON.stringify(config, null, 2)}\n`);
      setMessage("选题结果已复制。发给我之后，我按条目核对。");
    } catch {
      setMessage("复制失败，请手动选中下面的选题结果。");
    }
  }

  function restoreBaked() {
    if (!bakedConfig) return;
    clearLocalHomePicks();
    setConfig(bakedConfig);
    setMessage("已恢复成当前打包首页的选题。");
  }

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <p className="kicker">首页选题</p>
        <h1 className="text-2xl font-semibold text-foreground">挑选放到首页的条目</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          搜索移植或汉化条目，放到头图、移植区精选或汉化组动态。首页布局保持不变，这里只决定展示哪些条目。
          {persist === "toy" ? " 这是作者选题，普通用户看不到。选好并保存后告诉我，我来核对。" : ""}
        </p>
        <Link href="/" className="inline-block text-sm text-primary hover:text-foreground">
          返回首页
        </Link>
      </section>

      <section className="panel space-y-3 p-4">
        <label className="text-sm font-medium text-foreground" htmlFor="home-picker-search">
          搜索条目
        </label>
        <Input
          id="home-picker-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="输入游戏名、移植名或汉化名"
        />
        {query.trim() && hits.length === 0 ? (
          <p className="text-sm text-muted-foreground">没有找到匹配的条目。</p>
        ) : null}
        <div className="divide-y divide-border">
          {hits.map((hit) => (
            <div key={`${hit.kind}-${hit.slug}`} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="truncate font-medium text-foreground">{hit.title}</p>
                <p className="text-xs text-muted-foreground">{hit.meta}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" variant="secondary" onClick={() => addSpotlight(hit)}>
                  放到头图
                </Button>
                {hit.kind === "port" ? (
                  <Button type="button" size="sm" variant="outline" onClick={() => addPort(hit)}>
                    加入移植精选
                  </Button>
                ) : (
                  <Button type="button" size="sm" variant="outline" onClick={() => addHans(hit)}>
                    加入汉化动态
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <SlotList
        title="头图"
        hint="第 1 条是大海报，后 2 条在旁边。"
        items={config.spotlight.map((ref) => (ref.kind === "port" ? portHit(ref.slug) : hansHit(ref.slug))).filter((item): item is Hit => Boolean(item))}
        onMove={(index, offset) => setConfig((current) => ({ ...current, spotlight: moveItem(current.spotlight, index, offset) }))}
        onRemove={(index) => setConfig((current) => ({ ...current, spotlight: current.spotlight.filter((_, itemIndex) => itemIndex !== index) }))}
      />
      <SlotList
        title="移植区精选"
        hint="最多 8 条。"
        items={config.ports.map(portHit).filter((item): item is Hit => Boolean(item))}
        onMove={(index, offset) => setConfig((current) => ({ ...current, ports: moveItem(current.ports, index, offset) }))}
        onRemove={(index) => setConfig((current) => ({ ...current, ports: current.ports.filter((_, itemIndex) => itemIndex !== index) }))}
      />
      <SlotList
        title="汉化组动态"
        hint="最多 8 条。"
        items={config.hans.map(hansHit).filter((item): item is Hit => Boolean(item))}
        onMove={(index, offset) => setConfig((current) => ({ ...current, hans: moveItem(current.hans, index, offset) }))}
        onRemove={(index) => setConfig((current) => ({ ...current, hans: current.hans.filter((_, itemIndex) => itemIndex !== index) }))}
      />

      <div className="sticky bottom-20 z-10 flex flex-wrap items-center gap-3 rounded-lg border border-border bg-[var(--store-header)] px-3 py-3 lg:bottom-4">
        <Button type="button" onClick={save} disabled={saving || config.spotlight.length === 0}>
          {saving ? "正在保存…" : "保存首页选题"}
        </Button>
        {persist === "toy" ? (
          <Button type="button" variant="outline" onClick={copyPicks}>
            复制选题结果
          </Button>
        ) : null}
        {persist === "toy" && bakedConfig ? (
          <Button type="button" variant="ghost" onClick={restoreBaked}>
            恢复打包首页
          </Button>
        ) : null}
        {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}
      </div>
    </div>
  );
}

function SlotList({
  title,
  hint,
  items,
  onMove,
  onRemove,
}: {
  title: string;
  hint: string;
  items: Hit[];
  onMove: (index: number, offset: number) => void;
  onRemove: (index: number) => void;
}) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="section-title text-foreground">{title}</h2>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </div>
      {items.length === 0 ? (
        <div className="panel px-4 py-6 text-sm text-muted-foreground">这一栏还没有选题。</div>
      ) : (
        <div className="panel divide-y divide-border">
          {items.map((item, index) => (
            <div key={`${item.kind}-${item.slug}`} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="truncate font-medium text-foreground">
                  {index + 1}. {item.title}
                </p>
                <p className="text-xs text-muted-foreground">{item.meta}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" variant="outline" onClick={() => onMove(index, -1)} disabled={index === 0}>
                  上移
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={() => onMove(index, 1)} disabled={index === items.length - 1}>
                  下移
                </Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => onRemove(index)}>
                  拿掉
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

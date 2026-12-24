"use client";

import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import { Capsule } from "@/components/capsule";
import { Input } from "@/components/ui/input";
import { devices, ports, type OsFamily, type PortStatus } from "@/data/catalog";

const statuses: Array<PortStatus | "全部"> = ["全部", "可玩", "需调整", "双屏适配", "待复测"];

export function BrowsePorts() {
  const [query, setQuery] = useState("");
  const [os, setOs] = useState<OsFamily | "全部">("全部");
  const [dual, setDual] = useState<"全部" | "双屏" | "单屏">("全部");
  const [status, setStatus] = useState<PortStatus | "全部">("全部");

  const filtered = useMemo(() => {
    return ports.filter((port) => {
      const hay = `${port.title} ${port.originalTitle} ${port.summary} ${port.porter}`.toLowerCase();
      const matchQuery = hay.includes(query.trim().toLowerCase());
      const matchOs =
        os === "全部" ||
        port.deviceSlugs.some((slug) => devices.find((device) => device.slug === slug)?.os.includes(os));
      const matchDual =
        dual === "全部" || (dual === "双屏" ? port.dualScreenRelevant : !port.dualScreenRelevant);
      const matchStatus = status === "全部" || port.status === status;
      return matchQuery && matchOs && matchDual && matchStatus;
    });
  }, [query, os, dual, status]);

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
      <FilterAside>
        <div className="space-y-5">
        <FilterBlock title="搜索">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="游戏名、移植者"
            aria-label="搜索移植区"
            className="rounded-md"
          />
        </FilterBlock>
        <FilterBlock title="系统">
          <FilterSelect
            value={os}
            onChange={(value) => setOs(value as OsFamily | "全部")}
            options={["全部", "Linux", "Android", "Windows"]}
          />
        </FilterBlock>
        <FilterBlock title="屏幕">
          <FilterSelect
            value={dual}
            onChange={(value) => setDual(value as "全部" | "双屏" | "单屏")}
            options={["全部", "双屏", "单屏"]}
          />
        </FilterBlock>
        <FilterBlock title="移植状态">
          <div className="flex flex-wrap gap-2">
            {statuses.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setStatus(item)}
                className={`rounded-md px-2.5 py-1 text-xs ${
                  status === item ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </FilterBlock>
        </div>
      </FilterAside>
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-foreground">移植区</h1>
          <p className="text-sm text-muted-foreground">{filtered.length} 条结果</p>
        </div>
        {filtered.length === 0 ? (
          <Empty text="没有符合当前筛选的移植条目。可以清空搜索，或改回“全部”。" />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((port) => (
              <Capsule
                key={port.slug}
                href={`/ports/${port.slug}`}
                title={port.title}
                subtitle={port.kind}
                meta={port.status}
                mark={port.originalTitle}
                artKey={port.slug}
              />
            ))}
          </div>
        )}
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
        className="mb-3 flex h-10 w-full items-center justify-between rounded-md border border-border bg-card px-3 text-sm text-foreground lg:hidden"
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

export function Empty({ text }: { text: string }) {
  return (
    <div className="rounded-lg border border-dashed border-border px-4 py-12 text-center text-sm text-muted-foreground">
      {text}
    </div>
  );
}

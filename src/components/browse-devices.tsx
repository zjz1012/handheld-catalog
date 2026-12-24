"use client";

import { useMemo, useState } from "react";
import { Capsule } from "@/components/capsule";
import { Empty, FilterAside, FilterBlock, FilterSelect, Pager } from "@/components/browse-ports";
import { Input } from "@/components/ui/input";
import { deviceCover, devices, type DeviceKind, type OsFamily } from "@/data/catalog";

export function BrowseDevices() {
  const [query, setQuery] = useState("");
  const [os, setOs] = useState<OsFamily | "全部">("全部");
  const [dual, setDual] = useState<"全部" | "双屏" | "单屏">("全部");
  const [kind, setKind] = useState<DeviceKind | "全部">("全部");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return devices.filter((device) => {
      const hay = `${device.name} ${device.brand} ${device.chip} ${device.summary}`.toLowerCase();
      const matchQuery = hay.includes(query.trim().toLowerCase());
      const matchOs = os === "全部" || device.os.includes(os);
      const matchDual =
        dual === "全部" || (dual === "双屏" ? device.dualScreen : !device.dualScreen);
      const matchKind = kind === "全部" || device.group === kind;
      return matchQuery && matchOs && matchDual && matchKind;
    });
  }, [query, os, dual, kind]);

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
        </div>
      </FilterAside>
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="section-title text-2xl text-foreground">机型库</h1>
          <p className="text-sm text-muted-foreground">{filtered.length} 台机型</p>
        </div>
        <p className="text-sm text-muted-foreground">
          用来对照移植区和汉化组，可按系统、是否双屏筛选。
        </p>
        {filtered.length === 0 ? (
          <Empty text="没有符合筛选的机型。" />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((device) => (
              <Capsule
                key={device.slug}
                href={`/devices/${device.slug}`}
                title={device.name}
                subtitle={`${device.os.join(" / ")} · ${device.dualScreen ? "双屏" : "单屏"}`}
                mark={device.brand}
                artKey={device.slug}
                coverUrl={deviceCover(device)}
              />
            ))}
          </div>
        )}
        <Pager page={currentPage} pageCount={pageCount} onPage={setPage} />
      </section>
    </div>
  );
}

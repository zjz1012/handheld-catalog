"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Capsule } from "@/components/capsule";
import { CoverImage } from "@/components/cover-image";
import { StatusBadge } from "@/components/status-badge";
import { ToyActions } from "@/components/toy-actions";
import { readAuthorBypass, useToyRuntime } from "@/components/toy-runtime";
import { HOME_PICKS_EVENT, readLocalHomePreview, type HomePreview } from "@/lib/home-picks-storage";
import homeSummary from "./generated/home-summary.json";

export function ToyHomePage() {
  const { counts, genreCounts, spotlightCover, recent } = homeSummary;
  const { unlockSource } = useToyRuntime();
  const [authorMode, setAuthorMode] = useState(false);
  const [preview, setPreview] = useState<HomePreview | null>(null);

  useEffect(() => {
    const sync = () => {
      const author = unlockSource === "author" || readAuthorBypass();
      setAuthorMode(author);
      setPreview(author ? readLocalHomePreview() : null);
    };
    sync();
    window.addEventListener(HOME_PICKS_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(HOME_PICKS_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [unlockSource]);

  const featured = preview?.spotlight?.length ? preview.spotlight : homeSummary.spotlight;
  const pickedPorts = preview?.pickedPorts?.length ? preview.pickedPorts : homeSummary.pickedPorts;
  const spotlight = featured[0];
  const queue = featured.slice(1);

  return (
    <div className="space-y-6 lg:space-y-8">
      {spotlight ? (
      <section className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_280px]">
        <Link
          href={spotlight.href}
          className="group panel relative min-h-[188px] overflow-hidden lg:min-h-[260px]"
        >
          <div
            className="capsule-art absolute inset-0"
            style={{ ["--capsule-from" as string]: "#24342d", ["--capsule-to" as string]: "#111815" }}
          />
          <CoverImage src={spotlight.coverUrl || spotlightCover || undefined} alt="" className="absolute inset-0 h-full w-full object-cover opacity-55" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/30 lg:bg-gradient-to-r lg:from-black/85 lg:via-black/55 lg:to-black/20" />
          <div className="relative flex h-full min-h-[188px] flex-col justify-end p-5 lg:min-h-[260px] lg:justify-between lg:p-7">
            <p className="text-xs font-medium tracking-wide text-primary">{spotlight.kicker}</p>
            <div className="mt-2">
              <h1 className="text-2xl font-semibold leading-tight text-foreground lg:text-4xl">
                {spotlight.title}
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-foreground/85 line-clamp-2">
                {spotlight.summary}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <StatusBadge status={spotlight.status as "实测可玩" | "官方收录" | "需调优" | "已发布" | "更新维护" | "测试中"} />
                <span className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground">
                  查看详情
                </span>
              </div>
            </div>
          </div>
        </Link>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          {queue.map((item) => (
            <Link key={item.href} href={item.href} className="panel flex flex-col justify-between px-4 py-3.5 hover:border-primary/40">
              <div>
                <p className="text-xs text-primary">{item.kicker}</p>
                <p className="mt-1 font-medium text-foreground">{item.title}</p>
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
                  {item.summary}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
      ) : (
        <div className="panel px-4 py-8 text-sm text-muted-foreground">首页头图还没有选题。</div>
      )}

      {authorMode ? (
        <div className="flex justify-end">
          <Link href="/picker" className="text-sm text-primary hover:text-foreground">
            首页选题
          </Link>
        </div>
      ) : null}

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <HubCard href="/ports" title="移植区" count={`${counts.ports} 条`} text="PortMaster 与安卓原生移植" />
        <HubCard href="/hans" title="汉化组" count={`${counts.hansEntries} 条`} text={`${counts.hansGroups} 个组别与多平台汉化`} />
        <HubCard href="/devices" title="机型库" count={`${counts.devices} 台`} text="按系统与双屏对比选机" />
        <HubCard href="/search" title="全站搜索" count={`${counts.ports + counts.hansEntries} 条`} text={`${counts.videos} 个 B 站实测视频可检索`} />
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="section-title text-foreground">按游戏类型逛</h2>
          <Link href="/games" className="text-sm text-primary hover:text-foreground">
            进入游戏库 →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
          {(genreCounts ?? [])
            .filter((g) => g.name !== "其他佳作")
            .map((g) => (
              <Link
                key={g.name}
                href={`/games?genre=${encodeURIComponent(g.name)}`}
                className="panel flex items-center justify-between gap-2 px-3.5 py-3 transition hover:border-primary/50"
              >
                <span className="truncate text-sm font-medium text-foreground">{g.name}</span>
                <span className="shrink-0 text-xs font-medium text-primary">{g.count}</span>
              </Link>
            ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="section-title text-foreground">精选实测</h2>
          <Link href="/ports" className="text-sm text-primary hover:text-foreground">
            进入移植区 →
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {pickedPorts.slice(0, 6).map((port) => (
            <Capsule
              key={port.slug}
              href={`/ports/${port.slug}`}
              title={port.title}
              subtitle={port.kind}
              meta={port.status}
              mark={port.originalTitle}
              artKey={port.slug}
              coverUrl={port.coverUrl || undefined}
            />
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="section-title text-foreground">最近更新</h2>
          <Link href="/hans" className="text-sm text-primary hover:text-foreground">
            进入汉化组 →
          </Link>
        </div>
        <div className="panel divide-y divide-border">
          {recent.map((item) => {
            const href = item.isHans ? `/hans/${item.slug}` : `/ports/${item.slug}`;
            const section = item.isHans ? "汉化组" : "移植区";
            return (
              <Link
                key={item.slug}
                href={href}
                className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-secondary"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">{item.title}</p>
                  <p className="text-xs text-muted-foreground">{section}</p>
                </div>
                <p className="shrink-0 text-xs text-primary">{item.updated}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <ToyActions />
      </div>
    </div>
  );
}

function HubCard({
  href,
  title,
  count,
  text,
}: {
  href: string;
  title: string;
  count: string;
  text: string;
}) {
  return (
    <Link href={href} className="panel hub-card flex flex-col justify-between gap-1 px-3.5 py-3 hover:border-primary/40 sm:px-4 sm:py-3.5">
      <div className="flex items-baseline justify-between gap-1.5">
        <p className="whitespace-nowrap font-semibold text-foreground">{title}</p>
        <span className="whitespace-nowrap text-xs font-medium text-primary">{count}</span>
      </div>
      <p className="line-clamp-1 text-xs text-muted-foreground">{text}</p>
    </Link>
  );
}

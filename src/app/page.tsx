import { Suspense } from "react";
import Link from "next/link";
import { Capsule, CapsuleRow } from "@/components/capsule";
import { CoverImage } from "@/components/cover-image";
import { StatusBadge } from "@/components/status-badge";
import { ToyActions } from "@/components/toy-actions";
import {
  devices,
  getHansGroup,
  hansCover,
  hansEntries,
  hansGroups,
  portCover,
  ports,
  videos,
} from "@/data/catalog";
import { resolveHome } from "@/data/home";
import { readHomeConfig } from "@/lib/home-file";

export default function HomePage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">正在打开首页…</p>}>
      <HomePageContent />
    </Suspense>
  );
}

async function HomePageContent() {
  const home = resolveHome(await readHomeConfig());
  const spotlight = home.spotlight[0];
  const queue = home.spotlight.slice(1);
  const dualPorts = ports.filter((port) => port.dualScreenRelevant).slice(0, 8);
  const dualHans = hansEntries.filter((entry) => entry.dualScreenRelevant).slice(0, 8);
  const recent = [...ports, ...hansEntries]
    .slice()
    .sort((a, b) => b.updated.localeCompare(a.updated))
    .slice(0, 8);
  const spotlightCover = spotlight?.coverUrl;

  return (
    <div className="space-y-6 lg:space-y-8">
      {spotlight ? (
        <section className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_280px]">
          <Link
            href={spotlight.href}
            className="group panel relative min-h-[196px] overflow-hidden lg:min-h-[300px]"
          >
            <div
              className="capsule-art absolute inset-0"
              style={{ ["--capsule-from" as string]: "#3d6b58", ["--capsule-to" as string]: "#14241e" }}
            />
            <CoverImage src={spotlightCover} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="screen-bezel absolute inset-4 rounded-[0.55rem]" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/55 to-black/25 lg:bg-gradient-to-r lg:from-black/78 lg:via-black/40 lg:to-transparent" />
            <div className="relative flex h-full min-h-[196px] flex-col justify-end p-4 lg:min-h-[320px] lg:justify-between lg:p-8">
              <p className="hidden text-sm tracking-wide text-primary lg:block">{spotlight.title}</p>
              <div>
                <p className="kicker">{spotlight.kicker}</p>
                <h1 className="mt-2 text-2xl font-semibold leading-tight text-foreground lg:text-5xl">
                  {spotlight.title}
                </h1>
                <p className="mt-2 max-w-xl text-sm leading-6 text-foreground line-clamp-2 lg:mt-3 lg:line-clamp-none lg:leading-7">{spotlight.summary}</p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <StatusBadge status={spotlight.status} />
                  <span className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground">
                    查看这条
                  </span>
                </div>
              </div>
            </div>
          </Link>
          <div className="grid gap-2">
            {queue.map((item) => (
              <Link key={item.href} href={item.href} className="panel px-4 py-3 hover:border-primary/40">
                <p className="kicker">{item.kicker}</p>
                <p className="mt-1 font-medium text-foreground">{item.title}</p>
                <p className="mt-1 line-clamp-1 text-sm leading-6 text-muted-foreground lg:line-clamp-none">{item.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : (
        <div className="panel px-4 py-8 text-sm text-muted-foreground">首页头图还没有选题。</div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <ToyActions />
        <Link href="/picker" className="text-sm text-primary hover:text-foreground">
          首页选题
        </Link>
      </div>

      <section className="hidden gap-3 lg:grid lg:grid-cols-4">
        <HubCard href="/ports" title="移植区" text={`${ports.length} 条，含 PortMaster 与安卓原生移植`} />
        <HubCard href="/hans" title="汉化组" text={`${hansGroups.length} 个组别 · ${hansEntries.length} 条作品`} />
        <HubCard href="/devices" title="机型库" text={`${devices.length} 台掌机，可按系统和双屏筛选`} />
        <HubCard href="/search" title="实测视频" text={`${videos.length} 条公开视频出处`} />
      </section>

      {home.pickedPorts.length === 0 ? (
        <div className="panel px-4 py-6 text-sm text-muted-foreground">移植区精选还没有选题。</div>
      ) : (
      <CapsuleRow title="移植区精选" href="/ports">
        {home.pickedPorts.map((port) => (
          <div key={port.slug} className="w-[240px] shrink-0 sm:w-[320px]">
            <Capsule
              href={`/ports/${port.slug}`}
              title={port.title}
              subtitle={port.kind}
              meta={port.status}
              mark={port.originalTitle}
              artKey={port.slug}
              coverUrl={portCover(port)}
            />
          </div>
        ))}
      </CapsuleRow>
      )}

      {home.pickedHans.length === 0 ? (
        <div className="panel px-4 py-6 text-sm text-muted-foreground">汉化组动态还没有选题。</div>
      ) : (
      <CapsuleRow title="汉化组动态" href="/hans">
        {home.pickedHans.map((entry) => (
          <div key={entry.slug} className="w-[240px] shrink-0 sm:w-[320px]">
            <Capsule
              href={`/hans/${entry.slug}`}
              title={entry.title}
              subtitle={getHansGroup(entry.groupSlug)?.name ?? entry.kind}
              meta={entry.status}
              mark={entry.kind}
              artKey={entry.slug}
              coverUrl={hansCover(entry)}
            />
          </div>
        ))}
      </CapsuleRow>
      )}

      <CapsuleRow title="双屏相关" href="/ports">
        {dualPorts.map((port) => (
          <div key={port.slug} className="w-[240px] shrink-0 sm:w-[320px]">
            <Capsule
              href={`/ports/${port.slug}`}
              title={port.title}
              subtitle="移植区 · 双屏"
              meta={port.status}
              mark={port.originalTitle}
              artKey={`dual-${port.slug}`}
              coverUrl={portCover(port)}
            />
          </div>
        ))}
        {dualHans.map((entry) => (
          <div key={entry.slug} className="w-[240px] shrink-0 sm:w-[320px]">
            <Capsule
              href={`/hans/${entry.slug}`}
              title={entry.title}
              subtitle="汉化组 · 双屏"
              meta={entry.status}
              mark={entry.kind}
              artKey={`dual-${entry.slug}`}
              coverUrl={hansCover(entry)}
            />
          </div>
        ))}
      </CapsuleRow>

      <section className="space-y-3">
        <h2 className="section-title text-foreground">最近更新</h2>
        <div className="panel divide-y divide-border">
          {recent.map((item) => {
            const isHans = "groupSlug" in item;
            const href = isHans ? `/hans/${item.slug}` : `/ports/${item.slug}`;
            const section = isHans ? "汉化组" : "移植区";
            return (
              <Link
                key={item.slug}
                href={href}
                className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-secondary"
              >
                <div>
                  <p className="font-medium text-foreground">{item.title}</p>
                  <p className="text-xs text-muted-foreground">{section}</p>
                </div>
                <p className="text-sm text-primary">{item.updated}</p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function HubCard({ href, title, text }: { href: string; title: string; text: string }) {
  return (
    <Link href={href} className="panel hub-card px-4 py-4 hover:border-primary/40">
      <p className="font-medium text-foreground">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{text}</p>
    </Link>
  );
}

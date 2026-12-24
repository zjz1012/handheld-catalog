import Link from "next/link";
import { Capsule, CapsuleRow } from "@/components/capsule";
import { StatusBadge } from "@/components/status-badge";
import {
  collectedOn,
  devices,
  getHansGroup,
  hansEntries,
  hansGroups,
  ports,
  videos,
} from "@/data/catalog";

const featured = [
  {
    href: "/hans/bananaos-zh-cn",
    title: "BananaOS 简体中文",
    kicker: "汉化组 · 系统汉化",
    summary:
      "RG DS / RG DS Plus 双屏系统的简体中文维护版。公开视频记录了词条补全和后续中文特供更新。",
    status: "维护中" as const,
  },
  {
    href: "/ports/hollow-knight",
    title: "空洞骑士",
    kicker: "移植区 · PortMaster",
    summary: "Linux 掌机原生移植。官方页写明需自备正版文件，并给出 RG34XX-SP 帧率记录。",
    status: "可玩" as const,
  },
  {
    href: "/ports/3ds-dual-screen",
    title: "3DS 双屏模拟",
    kicker: "移植区 · 双屏适配",
    summary: "双屏掌机上的 3DS 体验入口，覆盖 Thor、Pocket DS、Flip 1S DS 和 RG DS。",
    status: "双屏适配" as const,
  },
];

export default function HomePage() {
  const spotlight = featured[0];
  const dualPorts = ports.filter((port) => port.dualScreenRelevant);
  const dualHans = hansEntries.filter((entry) => entry.dualScreenRelevant);
  const recent = [...ports, ...hansEntries]
    .slice()
    .sort((a, b) => b.updated.localeCompare(a.updated))
    .slice(0, 6);

  return (
    <div className="space-y-8">
      <p className="text-sm text-[#8f98a0]">样板商店 · 公开资料整理于 {collectedOn} · 只链视频，不提供下载</p>

      <section className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_280px]">
        <Link href={spotlight.href} className="group relative min-h-[280px] overflow-hidden bg-[#16202d] md:min-h-[360px]">
          <div className="capsule-art absolute inset-0" style={{ ["--capsule-from" as string]: "#1f6f5b", ["--capsule-to" as string]: "#0d2c26" }} />
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent" />
          <div className="relative flex h-full flex-col justify-end p-6 md:p-8">
            <p className="text-sm text-[#66c0f4]">{spotlight.kicker}</p>
            <h1 className="mt-2 text-3xl font-semibold text-white md:text-4xl">{spotlight.title}</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#c7d5e0]">{spotlight.summary}</p>
            <div className="mt-4">
              <StatusBadge status={spotlight.status} />
            </div>
          </div>
        </Link>
        <div className="grid gap-2">
          {featured.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="bg-[#16202d] px-4 py-3 hover:bg-[#2a475e]"
            >
              <p className="text-xs text-[#66c0f4]">{item.kicker}</p>
              <p className="mt-1 font-medium text-white">{item.title}</p>
              <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#8f98a0]">{item.summary}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <HubCard href="/ports" title="移植区" text={`${ports.length} 条移植与双屏适配`} />
        <HubCard href="/hans" title="汉化组" text={`${hansGroups.length} 个组别 · ${hansEntries.length} 条作品`} />
        <HubCard href="/devices" title="机型库" text={`${devices.length} 台掌机，可按系统和双屏筛选`} />
        <HubCard href="/search" title="实测视频" text={`${videos.length} 条公开视频出处`} />
      </section>

      <CapsuleRow title="移植区精选" href="/ports">
        {ports.map((port) => (
          <div key={port.slug} className="w-[280px] shrink-0 sm:w-[320px]">
            <Capsule
              href={`/ports/${port.slug}`}
              title={port.title}
              subtitle={port.kind}
              meta={port.status}
              artKey={port.slug}
            />
          </div>
        ))}
      </CapsuleRow>

      <CapsuleRow title="汉化组动态" href="/hans">
        {hansEntries.map((entry) => (
          <div key={entry.slug} className="w-[280px] shrink-0 sm:w-[320px]">
            <Capsule
              href={`/hans/${entry.slug}`}
              title={entry.title}
              subtitle={getHansGroup(entry.groupSlug)?.name ?? entry.kind}
              meta={entry.status}
              artKey={entry.slug}
            />
          </div>
        ))}
      </CapsuleRow>

      <CapsuleRow title="双屏相关" href="/ports">
        {dualPorts.map((port) => (
          <div key={port.slug} className="w-[280px] shrink-0 sm:w-[320px]">
            <Capsule
              href={`/ports/${port.slug}`}
              title={port.title}
              subtitle="移植区 · 双屏"
              meta={port.status}
              artKey={`dual-${port.slug}`}
            />
          </div>
        ))}
        {dualHans.map((entry) => (
          <div key={entry.slug} className="w-[280px] shrink-0 sm:w-[320px]">
            <Capsule
              href={`/hans/${entry.slug}`}
              title={entry.title}
              subtitle="汉化组 · 双屏"
              meta={entry.status}
              artKey={`dual-${entry.slug}`}
            />
          </div>
        ))}
      </CapsuleRow>

      <section className="space-y-3">
        <h2 className="text-lg font-medium text-white">最近更新</h2>
        <div className="divide-y divide-[#2a475e] bg-[#16202d]">
          {recent.map((item) => {
            const isHans = "groupSlug" in item;
            const href = isHans ? `/hans/${item.slug}` : `/ports/${item.slug}`;
            const section = isHans ? "汉化组" : "移植区";
            return (
              <Link key={item.slug} href={href} className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-[#2a475e]">
                <div>
                  <p className="font-medium text-white">{item.title}</p>
                  <p className="text-xs text-[#8f98a0]">{section}</p>
                </div>
                <p className="text-sm text-[#66c0f4]">{item.updated}</p>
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
    <Link href={href} className="bg-[#16202d] px-4 py-4 hover:bg-[#2a475e]">
      <p className="font-medium text-white">{title}</p>
      <p className="mt-1 text-sm text-[#8f98a0]">{text}</p>
    </Link>
  );
}

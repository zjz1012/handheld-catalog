import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { CoverImage } from "@/components/cover-image";

const palettes = [
  ["#3d6b58", "#14241e"],
  ["#8a5a2b", "#24180e"],
  ["#355f78", "#121c26"],
  ["#6a4a62", "#1d141c"],
  ["#6d5a32", "#1d180e"],
  ["#3d5870", "#141c24"],
  ["#45634c", "#141e18"],
  ["#6d4540", "#1e1413"],
];

const statusChip: Record<string, string> = {
  可玩: "bg-emerald-500/20 text-emerald-200",
  需调整: "bg-orange-500/20 text-orange-200",
  双屏适配: "bg-teal-500/20 text-teal-200",
  待复测: "bg-stone-500/25 text-stone-200",
  已发布: "bg-emerald-500/20 text-emerald-200",
  维护中: "bg-teal-500/20 text-teal-200",
  进行中: "bg-orange-500/20 text-orange-200",
};

function paletteFor(key: string) {
  let hash = 0;
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return palettes[hash % palettes.length];
}

export function Capsule({
  href,
  title,
  subtitle,
  meta,
  mark,
  artKey,
  coverUrl,
  wide = false,
}: {
  href: string;
  title: string;
  subtitle: string;
  meta?: string;
  mark?: string;
  artKey: string;
  coverUrl?: string;
  wide?: boolean;
}) {
  const [from, to] = paletteFor(artKey);
  const chipClass = meta ? (statusChip[meta] ?? "bg-secondary text-muted-foreground") : "";

  return (
    <Link
      href={href}
      className={`group panel block overflow-hidden hover:-translate-y-0.5 hover:border-primary/40 ${
        wide ? "min-w-[280px] sm:min-w-[320px]" : ""
      }`}
    >
      <div
        className="capsule-art relative aspect-[460/215]"
        style={
          {
            "--capsule-from": from,
            "--capsule-to": to,
          } as CSSProperties
        }
      >
        <CoverImage src={coverUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="screen-bezel absolute inset-3 rounded-[0.45rem] bg-black/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/78 via-black/18 to-transparent" />
        {mark ? (
          <p className="absolute left-5 top-5 max-w-[70%] truncate text-xs tracking-wide text-primary">
            {mark}
          </p>
        ) : null}
        <div className="absolute inset-x-5 bottom-4">
          <p className="line-clamp-2 text-base font-semibold leading-6 tracking-wide text-foreground lg:text-lg lg:leading-snug">
            {title}
          </p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 px-3 py-2.5 text-xs text-muted-foreground">
        <span className="truncate">{subtitle}</span>
        {meta ? (
          <span className={`shrink-0 rounded-full px-2 py-0.5 ${chipClass}`}>{meta}</span>
        ) : null}
      </div>
    </Link>
  );
}

export function CapsuleRow({
  title,
  href,
  children,
}: {
  title: string;
  href?: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-end justify-between gap-3">
        <h2 className="section-title text-foreground">{title}</h2>
        {href ? (
          <Link href={href} className="text-sm text-primary hover:text-foreground">
            查看全部
          </Link>
        ) : null}
      </div>
      <div className="store-scroll flex gap-3 overflow-x-auto pb-2">{children}</div>
    </section>
  );
}

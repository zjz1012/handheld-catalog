import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

const palettes = [
  ["#1f6f5b", "#0d2c26"],
  ["#8a4b1f", "#2b160b"],
  ["#2d5f8a", "#102033"],
  ["#6b3d78", "#241428"],
  ["#7a6230", "#241c0d"],
  ["#355c7d", "#14202c"],
  ["#3f6b4a", "#15241a"],
  ["#7a3b3b", "#261414"],
];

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
  artKey,
  wide = false,
}: {
  href: string;
  title: string;
  subtitle: string;
  meta?: string;
  artKey: string;
  wide?: boolean;
}) {
  const [from, to] = paletteFor(artKey);

  return (
    <Link
      href={href}
      className={`group block overflow-hidden bg-[#16202d] transition-transform hover:-translate-y-0.5 ${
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
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <div className="absolute inset-x-3 bottom-3">
          <p className="text-lg font-semibold tracking-wide text-white drop-shadow">
            {title}
          </p>
          <p className="mt-1 line-clamp-1 text-xs text-white/75">{subtitle}</p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 px-3 py-2 text-xs text-[#8f98a0]">
        <span className="truncate">{subtitle}</span>
        {meta ? <span className="shrink-0 text-[#66c0f4]">{meta}</span> : null}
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
        <h2 className="text-lg font-medium text-white">{title}</h2>
        {href ? (
          <Link href={href} className="text-sm text-[#66c0f4] hover:text-white">
            查看全部
          </Link>
        ) : null}
      </div>
      <div className="store-scroll flex gap-3 overflow-x-auto pb-2">{children}</div>
    </section>
  );
}

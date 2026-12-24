"use client";

import { useState } from "react";

type VideoEmbedProps = {
  bvid: string;
  title: string;
  href?: string;
};

export function VideoEmbed({ bvid, title, href }: VideoEmbedProps) {
  const [playing, setPlaying] = useState(false);
  const src = `https://player.bilibili.com/player.html?bvid=${encodeURIComponent(bvid)}&autoplay=1&danmaku=0&high_quality=1`;

  if (!playing) {
    return (
      <button
        type="button"
        onClick={() => setPlaying(true)}
        className="capsule-art relative flex aspect-video w-full items-end overflow-hidden rounded-[var(--radius)] border border-border text-left"
        style={{ ["--capsule-from" as string]: "#3d4a3a", ["--capsule-to" as string]: "#161410" }}
      >
        <span className="absolute inset-3 rounded-[0.4rem] border border-white/15" />
        <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <span className="relative flex w-full items-center gap-3 p-4">
          <span className="flex size-11 items-center justify-center rounded-full bg-primary text-lg text-primary-foreground">
            ▶
          </span>
          <span>
            <span className="block text-sm font-medium text-foreground">播放实测视频</span>
            <span className="mt-1 block text-xs text-muted-foreground">{title}</span>
          </span>
        </span>
      </button>
    );
  }

  return (
    <div className="overflow-hidden rounded-[var(--radius)] border border-border bg-black">
      <iframe
        title={title}
        src={src}
        className="aspect-video w-full"
        allow="autoplay; fullscreen"
        allowFullScreen
        scrolling="no"
      />
      {href ? (
        <p className="border-t border-border bg-card px-3 py-2 text-xs text-muted-foreground">
          <a href={href} className="text-primary hover:text-foreground" target="_blank" rel="noreferrer">
            在 B 站打开原视频
          </a>
        </p>
      ) : null}
    </div>
  );
}

"use client";

import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { CoverImage } from "@/components/cover-image";
import { useToyRuntime } from "@/components/toy-runtime";
import { videoCover } from "@/data/catalog";
import { openBilibiliVideo } from "@/lib/toy";

export function OpenVideoButton({ bvid, href }: { bvid: string; href?: string }) {
  const publicUrl = href ?? `https://www.bilibili.com/video/${bvid}/`;
  return (
    <button
      type="button"
      onClick={() => openBilibiliVideo(bvid, publicUrl)}
      className="inline-flex shrink-0 items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
    >
      前往 B 站原视频
      <ExternalLink className="size-3.5" />
    </button>
  );
}

type VideoEmbedProps = {
  bvid: string;
  title: string;
  href?: string;
};

export function VideoEmbed({ bvid, title, href }: VideoEmbedProps) {
  const [playing, setPlaying] = useState(false);
  const { coverFor } = useToyRuntime();
  const cover = coverFor(bvid, videoCover(bvid));
  const src = `https://player.bilibili.com/player.html?bvid=${encodeURIComponent(bvid)}&autoplay=1&danmaku=0&high_quality=1`;
  const publicUrl = href ?? `https://www.bilibili.com/video/${bvid}/`;

  if (!playing) {
    return (
      <button
        type="button"
        onClick={() => setPlaying(true)}
        className="capsule-art relative flex aspect-video w-full items-end overflow-hidden rounded-[var(--radius)] border border-border text-left"
        style={{ ["--capsule-from" as string]: "#3d4a3a", ["--capsule-to" as string]: "#161410" }}
      >
        <CoverImage src={cover} alt="" className="absolute inset-0 h-full w-full object-cover" />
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
      <p className="border-t border-border bg-card px-3 py-2 text-xs text-muted-foreground">
        <button
          type="button"
          className="text-primary hover:text-foreground"
          onClick={() => openBilibiliVideo(bvid, publicUrl)}
        >
          在 B 站打开原视频
        </button>
      </p>
    </div>
  );
}

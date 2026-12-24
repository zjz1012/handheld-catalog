import Link from "next/link";
import type { ReactNode } from "react";
import { CopyButton } from "@/components/copy-button";
import { VideoEmbed } from "@/components/video-embed";
import type { VideoRef } from "@/data/catalog";

export function StoreDetail({
  backHref,
  backLabel,
  kicker,
  title,
  subtitle,
  summary,
  badges,
  media,
  sidebar,
  about,
  tags,
  related,
}: {
  backHref: string;
  backLabel: string;
  kicker: string;
  title: string;
  subtitle?: string;
  summary: string;
  badges: ReactNode;
  media: ReactNode;
  sidebar: ReactNode;
  about: ReactNode;
  tags: string[];
  related: ReactNode;
}) {
  return (
    <article className="space-y-6">
      <Link href={backHref} className="text-sm text-[#66c0f4] hover:text-white">
        {backLabel}
      </Link>
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm text-[#66c0f4]">{kicker}</p>
          <h1 className="mt-1 text-3xl font-semibold text-white">{title}</h1>
          {subtitle ? <p className="mt-1 text-[#8f98a0]">{subtitle}</p> : null}
        </div>
        <CopyButton text={title} label="复制标题" />
      </div>
      <div className="flex flex-wrap gap-2">{badges}</div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-4">{media}</div>
        <aside className="space-y-4 bg-[#16202d] p-4">
          <p className="text-sm leading-6 text-[#c7d5e0]">{summary}</p>
          {sidebar}
        </aside>
      </div>
      <section className="space-y-3 bg-[#16202d] p-4">
        <h2 className="text-lg font-medium text-white">关于此条目</h2>
        {about}
      </section>
      <section className="space-y-3">
        <h2 className="text-lg font-medium text-white">标签</h2>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span key={tag} className="bg-[#2a475e] px-2 py-1 text-xs text-[#c7d5e0]">
              {tag}
            </span>
          ))}
        </div>
      </section>
      <section className="space-y-3">
        <h2 className="text-lg font-medium text-white">相关条目</h2>
        {related}
      </section>
    </article>
  );
}

export function VideoGallery({ videos, empty }: { videos: VideoRef[]; empty: string }) {
  if (videos.length === 0) {
    return (
      <div className="border border-dashed border-[#2a475e] px-4 py-12 text-sm text-[#8f98a0]">
        {empty}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {videos.map((video) => (
        <div key={video.bvid} className="space-y-2 bg-[#16202d] p-3">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <Link href={`/videos/${video.bvid}`} className="font-medium text-white hover:text-[#66c0f4]">
                {video.title}
              </Link>
              <p className="text-sm text-[#8f98a0]">
                {video.author} · {video.published}
              </p>
            </div>
            <CopyButton text={video.title} label="复制视频标题" />
          </div>
          <VideoEmbed bvid={video.bvid} title={video.title} />
          <p className="text-sm text-[#8f98a0]">{video.why}</p>
        </div>
      ))}
    </div>
  );
}

export function SideFact({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="border-t border-[#2a475e] pt-3 text-sm">
      <p className="text-[#8f98a0]">{label}</p>
      <div className="mt-1 text-[#c7d5e0]">{value}</div>
    </div>
  );
}

export function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-[#8f98a0]">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

import Link from "next/link";
import type { ReactNode } from "react";
import { CopyButton } from "@/components/copy-button";
import { CoverImage } from "@/components/cover-image";
import { ToyActions } from "@/components/toy-actions";
import { OpenVideoButton, VideoEmbed } from "@/components/video-embed";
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
  coverUrl,
  favoriteKey,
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
  coverUrl?: string;
  favoriteKey?: string;
}) {
  return (
    <article className="space-y-6">
      <Link href={backHref} className="text-sm text-primary hover:text-foreground">
        {backLabel}
      </Link>
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm text-primary">{kicker}</p>
          <h1 className="mt-1 text-2xl font-semibold leading-tight text-foreground lg:text-3xl">{title}</h1>
          {subtitle ? <p className="mt-1 text-muted-foreground">{subtitle}</p> : null}
        </div>
        <div className="flex flex-col items-start gap-2">
          <CopyButton text={title} label="复制标题" />
          <ToyActions
            title={title}
            subtitle={subtitle || kicker}
            tags={tags}
            favoriteKey={favoriteKey}
          />
        </div>
      </div>
      {coverUrl ? (
        <div className="panel relative aspect-[16/7] overflow-hidden">
          <CoverImage src={coverUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2">{badges}</div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-4">{media}</div>
        <aside className="panel space-y-4 p-4">
          <p className="text-sm leading-6 text-foreground">{summary}</p>
          {sidebar}
        </aside>
      </div>
      <section className="panel space-y-3 p-4">
        <h2 className="section-title text-foreground">关于此条目</h2>
        {about}
      </section>
      <section className="space-y-3">
        <h2 className="section-title text-foreground">标签</h2>
        <div className="flex flex-wrap gap-2">
          {[...new Set(tags)].map((tag) => (
            <span key={tag} className="rounded-md bg-secondary px-2 py-1 text-xs text-foreground">
              {tag}
            </span>
          ))}
        </div>
      </section>
      <section className="space-y-3">
        <h2 className="section-title text-foreground">相关条目</h2>
        {related}
      </section>
    </article>
  );
}

export function VideoGallery({ videos, empty }: { videos: VideoRef[]; empty: string }) {
  if (videos.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border px-4 py-12 text-sm text-muted-foreground">
        {empty}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {videos.map((video) => (
        <div key={video.bvid} className="panel space-y-2 p-3">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <Link href={`/videos/${video.bvid}`} className="font-medium text-foreground hover:text-primary">
                {video.title}
              </Link>
              <p className="text-sm text-muted-foreground">
                {video.author} · {video.published}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <OpenVideoButton bvid={video.bvid} href={video.url} />
              <CopyButton text={video.title} label="复制视频标题" />
            </div>
          </div>
          <VideoEmbed bvid={video.bvid} title={video.title} href={video.url} />
          <p className="text-sm text-muted-foreground">{video.why}</p>
        </div>
      ))}
    </div>
  );
}

export function SideFact({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="border-t border-border pt-3 text-sm">
      <p className="text-muted-foreground">{label}</p>
      <div className="mt-1 text-foreground">{value}</div>
    </div>
  );
}

export function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

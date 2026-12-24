import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CopyButton } from "@/components/copy-button";
import { ToyActions } from "@/components/toy-actions";
import { VideoEmbed } from "@/components/video-embed";
import { getVideo, hansEntries, ports, videos } from "@/data/catalog";

export function generateStaticParams() {
  return videos.map((video) => ({ bvid: video.bvid }));
}

export async function generateMetadata({
  params,
}: PageProps<"/videos/[bvid]">) {
  const { bvid } = await params;
  const video = getVideo(bvid);
  return { title: video ? `${video.title} · 掌机移植图鉴` : "未找到视频" };
}

export default function VideoPage({
  params,
}: PageProps<"/videos/[bvid]">) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">正在打开视频…</p>}>
      <VideoDetail params={params} />
    </Suspense>
  );
}

async function VideoDetail({
  params,
}: {
  params: Promise<{ bvid: string }>;
}) {
  const { bvid } = await params;
  const video = getVideo(bvid);
  if (!video) notFound();
  const relatedPorts = ports.filter((port) =>
    port.videos.some((item) => item.bvid === video.bvid),
  );
  const relatedHans = hansEntries.filter((entry) =>
    entry.videos.some((item) => item.bvid === video.bvid),
  );

  return (
    <article className="space-y-6">
      <Link href="/" className="text-sm text-primary hover:text-foreground">
        返回商店首页
      </Link>
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm text-primary">实测视频</p>
          <h1 className="mt-1 text-3xl font-semibold text-foreground">{video.title}</h1>
          <p className="mt-2 text-muted-foreground">
            {video.author} · {video.published} · {video.bvid}
          </p>
        </div>
        <div className="flex flex-col items-start gap-2">
          <CopyButton text={video.title} label="复制标题" />
          <ToyActions path={`videos/${video.bvid}`} />
        </div>
      </div>
      <p className="max-w-3xl leading-7 text-foreground">{video.why}</p>
      <VideoEmbed bvid={video.bvid} title={video.title} href={video.url} />
      <section className="space-y-3">
        <h2 className="text-lg font-medium text-foreground">对应图鉴条目</h2>
        {relatedPorts.length === 0 && relatedHans.length === 0 ? (
          <p className="text-sm text-muted-foreground">这条视频作为背景资料收录，尚未拆到单款条目。</p>
        ) : (
          <div className="grid gap-2">
            {relatedPorts.map((port) => (
              <Link
                key={port.slug}
                href={`/ports/${port.slug}`}
                className="panel px-4 py-3 hover:bg-secondary"
              >
                移植区 · {port.title}
              </Link>
            ))}
            {relatedHans.map((entry) => (
              <Link
                key={entry.slug}
                href={`/hans/${entry.slug}`}
                className="panel px-4 py-3 hover:bg-secondary"
              >
                汉化组 · {entry.title}
              </Link>
            ))}
          </div>
        )}
      </section>
    </article>
  );
}

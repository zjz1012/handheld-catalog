import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getVideo, videos } from "@/data/catalog";
import { VideoDetailView } from "@/views/video-detail";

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
  return <VideoDetailView video={video} />;
}

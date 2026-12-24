import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Capsule } from "@/components/capsule";
import { StatusBadge } from "@/components/status-badge";
import { BulletList, SideFact, StoreDetail, VideoGallery } from "@/components/store-detail";
import { Badge } from "@/components/ui/badge";
import { getDevice, getPort, portCover, ports, portTags } from "@/data/catalog";

export function generateStaticParams() {
  return ports.map((port) => ({ slug: port.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/ports/[slug]">) {
  const { slug } = await params;
  const port = getPort(slug);
  return { title: port ? `${port.title} · 掌机移植图鉴` : "未找到条目" };
}

export default function PortPage({ params }: PageProps<"/ports/[slug]">) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">正在打开移植条目…</p>}>
      <PortDetail params={params} />
    </Suspense>
  );
}

async function PortDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const port = getPort(slug);
  if (!port) notFound();
  const related = ports.filter((item) => item.slug !== port.slug).slice(0, 3);

  return (
    <StoreDetail
      backHref="/ports"
      backLabel="返回移植区"
      kicker="移植区"
      title={port.title}
      subtitle={port.originalTitle}
      summary={port.summary}
      coverUrl={portCover(port)}
      badges={
        <>
          <StatusBadge status={port.status} />
          <Badge variant="outline">{port.kind}</Badge>
          <Badge variant="outline">{port.fileNeed}</Badge>
        </>
      }
      media={
        <VideoGallery
          videos={port.videos}
          empty="这条目前以公开移植页为主，还没有绑定可核对的实测视频。"
        />
      }
      sidebar={
        <>
          <SideFact label="移植者" value={port.porter} />
          <SideFact label="系统" value={port.systems.join("、")} />
          <SideFact
            label="相关机型"
            value={
              <div className="flex flex-wrap gap-2">
                {port.deviceSlugs.map((deviceSlug) => {
                  const device = getDevice(deviceSlug);
                  if (!device) return null;
                  return (
                    <Link key={device.slug} href={`/devices/${device.slug}`} className="text-primary hover:text-foreground">
                      {device.name}
                    </Link>
                  );
                })}
              </div>
            }
          />
          <SideFact label="资料更新" value={port.updated} />
        </>
      }
      about={
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <h3 className="mb-2 font-medium text-foreground">运行条件</h3>
            <BulletList items={port.requirements} />
          </div>
          <div>
            <h3 className="mb-2 font-medium text-foreground">已知情况</h3>
            <BulletList items={port.knownIssues} />
          </div>
          <div className="md:col-span-2 text-sm text-muted-foreground">
            {port.sources.map((source) => (
              <p key={source.label}>
                {source.label}：{source.detail}
              </p>
            ))}
          </div>
        </div>
      }
      tags={portTags(port)}
      related={
        <div className="grid gap-3 sm:grid-cols-3">
          {related.map((item) => (
            <Capsule
              key={item.slug}
              href={`/ports/${item.slug}`}
              title={item.title}
              subtitle={item.kind}
              meta={item.status}
              mark={item.originalTitle}
              artKey={item.slug}
              coverUrl={portCover(item)}
            />
          ))}
        </div>
      }
    />
  );
}

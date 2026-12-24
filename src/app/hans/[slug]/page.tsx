import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Capsule } from "@/components/capsule";
import { StatusBadge } from "@/components/status-badge";
import { BulletList, SideFact, StoreDetail, VideoGallery } from "@/components/store-detail";
import { Badge } from "@/components/ui/badge";
import { getDevice, getHansEntry, getHansGroup, hansCover, hansEntries, hansTags } from "@/data/catalog";

export function generateStaticParams() {
  return hansEntries.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/hans/[slug]">) {
  const { slug } = await params;
  const entry = getHansEntry(slug);
  return { title: entry ? `${entry.title} · 掌机移植图鉴` : "未找到条目" };
}

export default function HansEntryPage({ params }: PageProps<"/hans/[slug]">) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">正在打开汉化条目…</p>}>
      <HansDetail params={params} />
    </Suspense>
  );
}

async function HansDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = getHansEntry(slug);
  if (!entry) notFound();
  const group = getHansGroup(entry.groupSlug);
  const related = hansEntries.filter((item) => item.slug !== entry.slug).slice(0, 3);

  return (
    <StoreDetail
      backHref="/hans"
      backLabel="返回汉化组"
      kicker={group ? `汉化组 · ${group.name}` : "汉化组"}
      title={entry.title}
      subtitle={entry.kind}
      summary={entry.summary}
      coverUrl={hansCover(entry)}
      badges={
        <>
          <StatusBadge status={entry.status} />
          <Badge variant="outline">{entry.kind}</Badge>
          {entry.dualScreenRelevant ? <Badge variant="secondary">双屏</Badge> : null}
        </>
      }
      media={
        <VideoGallery
          videos={entry.videos}
          empty="这条目前以公开介绍为主，单作实测视频待继续整理。"
        />
      }
      sidebar={
        <>
          <SideFact
            label="汉化组"
            value={
              group ? (
                <Link href={`/groups/${group.slug}`} className="text-primary hover:text-foreground">
                  {group.name}
                </Link>
              ) : (
                "待补充"
              )
            }
          />
          <SideFact label="系统 / 平台" value={entry.systems.join("、")} />
          <SideFact
            label="相关机型"
            value={
              <div className="flex flex-wrap gap-2">
                {entry.deviceSlugs.map((deviceSlug) => {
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
          <SideFact label="资料更新" value={entry.updated} />
        </>
      }
      about={
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <h3 className="mb-2 font-medium text-foreground">使用条件</h3>
            <BulletList items={entry.requirements} />
          </div>
          <div>
            <h3 className="mb-2 font-medium text-foreground">已知情况</h3>
            <BulletList items={entry.notes} />
          </div>
          <div className="md:col-span-2 text-sm text-muted-foreground">
            {entry.sources.map((source) => (
              <p key={source.label}>
                {source.label}：{source.detail}
              </p>
            ))}
          </div>
        </div>
      }
      tags={hansTags(entry)}
      related={
        <div className="grid gap-3 sm:grid-cols-3">
          {related.map((item) => (
            <Capsule
              key={item.slug}
              href={`/hans/${item.slug}`}
              title={item.title}
              subtitle={item.kind}
              meta={item.status}
              mark={item.kind}
              artKey={item.slug}
              coverUrl={hansCover(item)}
            />
          ))}
        </div>
      }
    />
  );
}

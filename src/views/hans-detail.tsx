import Link from "next/link";
import { Capsule } from "@/components/capsule";
import { HansAboutCard } from "@/components/entry-guide";
import { StatusBadge } from "@/components/status-badge";
import { SideFact, StoreDetail, VideoGallery } from "@/components/store-detail";
import { Badge } from "@/components/ui/badge";
import { getDevice, getHansGroup, hansCover, hansEntries, hansTags, relatedCrossEntries, type HansEntry } from "@/data/catalog";

export function HansDetailView({ entry }: { entry: HansEntry }) {
  const group = getHansGroup(entry.groupSlug);
  const crossRelated = relatedCrossEntries(entry.title, `/hans/${entry.slug}`, 6);
  const fallbackRelated = crossRelated.length > 0
    ? []
    : hansEntries
        .filter((item) => item.slug !== entry.slug && (item.genres ?? []).some((g) => (entry.genres ?? []).includes(g)))
        .slice(0, 3);

  return (
    <StoreDetail
      backHref="/hans"
      backLabel="返回汉化组"
      kicker={group ? `汉化组 · ${group.name}` : "汉化组"}
      title={entry.title}
      subtitle={entry.kind}
      summary={entry.summary}
      coverUrl={entry.videos.length > 0 ? undefined : hansCover(entry)}
      favoriteKey={`hans:${entry.slug}`}
      badges={
        <>
          <StatusBadge status={entry.status} />
          <Badge variant="outline">{entry.kind}</Badge>
          {entry.dualScreenRelevant ? <Badge variant="secondary">双屏</Badge> : null}
          {(entry.genres ?? []).map((g) => (
            <Link key={g} href={`/games?genre=${encodeURIComponent(g)}`}>
              <Badge variant="secondary" className="hover:border-primary/50">{g}</Badge>
            </Link>
          ))}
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
      about={<HansAboutCard entry={entry} />}
      tags={hansTags(entry)}
      related={
        <div className="grid gap-3 sm:grid-cols-3">
          {crossRelated.length > 0
            ? crossRelated.map((item) => (
                <Capsule
                  key={item.href}
                  href={item.href}
                  title={item.title}
                  subtitle={`${item.badge} · ${item.sub}`}
                  meta={item.badge}
                  mark={item.sub}
                  artKey={item.artKey}
                  coverUrl={item.coverUrl}
                />
              ))
            : fallbackRelated.map((item) => (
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

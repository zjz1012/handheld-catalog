import Link from "next/link";
import { Capsule } from "@/components/capsule";
import { PortAboutCard } from "@/components/entry-guide";
import { StatusBadge } from "@/components/status-badge";
import { SideFact, StoreDetail, VideoGallery } from "@/components/store-detail";
import { Badge } from "@/components/ui/badge";
import { getDevice, portCover, ports, portTags, relatedCrossEntries, type PortEntry } from "@/data/catalog";

export function PortDetailView({ port }: { port: PortEntry }) {
  const crossRelated = relatedCrossEntries(port.title, `/ports/${port.slug}`, 6);
  const fallbackRelated = crossRelated.length > 0
    ? []
    : ports
        .filter((item) => item.slug !== port.slug && (item.genres ?? []).some((g) => (port.genres ?? []).includes(g)))
        .slice(0, 3);
  const cover = portCover(port);
  const firstVideoCover = port.videos[0]?.coverUrl;
  const showTopCover = cover && !(port.videos.length > 0 && (!firstVideoCover || cover === firstVideoCover));

  return (
    <StoreDetail
      backHref="/ports"
      backLabel="返回移植区"
      kicker="移植区"
      title={port.title}
      subtitle={port.originalTitle}
      summary={port.summary}
      coverUrl={showTopCover ? cover : undefined}
      favoriteKey={`port:${port.slug}`}
      badges={
        <>
          <StatusBadge status={port.status} />
          <Badge variant="outline">{port.kind}</Badge>
          <Badge variant="outline">{port.fileNeed}</Badge>
          {(port.genres ?? []).map((g) => (
            <Link key={g} href={`/games?genre=${encodeURIComponent(g)}`}>
              <Badge variant="secondary" className="hover:border-primary/50">{g}</Badge>
            </Link>
          ))}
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
      about={<PortAboutCard port={port} />}
      tags={portTags(port)}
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

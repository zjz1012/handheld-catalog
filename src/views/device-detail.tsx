import Link from "next/link";
import { Capsule } from "@/components/capsule";
import { BulletList, SideFact, StoreDetail } from "@/components/store-detail";
import { Badge } from "@/components/ui/badge";
import {
  deviceCover,
  deviceTags,
  hansCover,
  hansForDevice,
  portCover,
  portsForDevice,
  type Device,
} from "@/data/catalog";

export function DeviceDetailView({ device }: { device: Device }) {
  const relatedPorts = portsForDevice(device.slug)
    .slice()
    .sort((a, b) => {
      const scoreA =
        (portCover(a) ? 4 : 0) +
        (a.videos.length > 0 ? 2 : 0) +
        (a.status === "实测可玩" ? 1 : 0);
      const scoreB =
        (portCover(b) ? 4 : 0) +
        (b.videos.length > 0 ? 2 : 0) +
        (b.status === "实测可玩" ? 1 : 0);
      if (scoreB !== scoreA) return scoreB - scoreA;
      return b.updated.localeCompare(a.updated);
    });
  const relatedHans = hansForDevice(device.slug)
    .slice()
    .sort((a, b) => {
      const scoreA =
        (hansCover(a) ? 4 : 0) +
        (a.videos.length > 0 ? 2 : 0) +
        (a.status === "已发布" ? 1 : 0);
      const scoreB =
        (hansCover(b) ? 4 : 0) +
        (b.videos.length > 0 ? 2 : 0) +
        (b.status === "已发布" ? 1 : 0);
      if (scoreB !== scoreA) return scoreB - scoreA;
      return b.updated.localeCompare(a.updated);
    });
  const shownPorts = relatedPorts.slice(0, 6);
  const shownHans = relatedHans.slice(0, 6);

  return (
    <StoreDetail
      backHref="/devices"
      backLabel="返回机型库"
      kicker="机型库"
      title={device.name}
      subtitle={`${device.brand} · ${device.chip}`}
      summary={device.summary}
      coverUrl={deviceCover(device)}
      badges={
        <>
          <Badge variant="outline">{device.os.join(" / ")}</Badge>
          <Badge variant={device.dualScreen ? "secondary" : "outline"}>
            {device.dualScreen ? "双屏" : "单屏"}
          </Badge>
        </>
      }
      media={
        <div className="space-y-4">
          <div>
            <h2 className="mb-3 text-lg font-medium text-foreground">
              相关移植
              {relatedPorts.length > shownPorts.length ? ` · 先看 ${shownPorts.length} / ${relatedPorts.length}` : ""}
            </h2>
            {relatedPorts.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border px-4 py-8 text-sm text-muted-foreground">
                这台机型还没有挂上具体移植条目。
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {shownPorts.map((port) => (
                  <Capsule
                    key={port.slug}
                    href={`/ports/${port.slug}`}
                    title={port.title}
                    subtitle={port.kind}
                    meta={port.status}
                    mark={port.originalTitle}
                    artKey={port.slug}
                    coverUrl={portCover(port)}
                  />
                ))}
              </div>
            )}
          </div>
          <div>
            <h2 className="mb-3 text-lg font-medium text-foreground">
              相关汉化
              {relatedHans.length > shownHans.length ? ` · 先看 ${shownHans.length} / ${relatedHans.length}` : ""}
            </h2>
            {relatedHans.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border px-4 py-8 text-sm text-muted-foreground">
                这台机型还没有挂上汉化条目。
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {shownHans.map((entry) => (
                  <Capsule
                    key={entry.slug}
                    href={`/hans/${entry.slug}`}
                    title={entry.title}
                    subtitle={entry.kind}
                    meta={entry.status}
                    mark={entry.kind}
                    artKey={entry.slug}
                    coverUrl={hansCover(entry)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      }
      sidebar={
        <>
          <SideFact label="内存" value={device.ram} />
          <SideFact label="屏幕" value={device.display} />
          <SideFact label="系统" value={device.systems.join("、")} />
        </>
      }
      about={<BulletList items={device.notes} />}
      tags={deviceTags(device)}
      related={
        <p className="text-sm text-muted-foreground">
          回到
          <Link href="/ports" className="mx-1 text-primary hover:text-foreground">
            移植区
          </Link>
          或
          <Link href="/hans" className="mx-1 text-primary hover:text-foreground">
            汉化组
          </Link>
          继续按作品浏览。
        </p>
      }
    />
  );
}

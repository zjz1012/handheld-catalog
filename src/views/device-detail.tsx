import Link from "next/link";
import { DeviceOwnButton } from "@/components/device-own-button";
import { DeviceRelatedTabs } from "@/components/device-related-tabs";
import { BulletList, SideFact, StoreDetail } from "@/components/store-detail";
import { Badge } from "@/components/ui/badge";
import {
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

  return (
    <StoreDetail
      backHref="/devices"
      backLabel="返回机型库"
      kicker="机型库"
      title={device.name}
      subtitle={`${device.brand} · ${device.chip}`}
      summary={device.summary}
      badges={
        <>
          <Badge variant="outline">{device.os.join(" / ")}</Badge>
          <Badge variant={device.dualScreen ? "secondary" : "outline"}>
            {device.dualScreen ? "双屏" : "单屏"}
          </Badge>
        </>
      }
      media={
        <DeviceRelatedTabs
          deviceSlug={device.slug}
          ports={relatedPorts}
          hans={relatedHans}
        />
      }
      sidebar={
        <>
          <DeviceOwnButton slug={device.slug} name={device.name} />
          <SideFact label="内存" value={device.ram} />
          <SideFact label="屏幕" value={device.display} />
          <SideFact label="系统" value={device.systems.join("、")} />
        </>
      }
      about={<BulletList items={device.notes} />}
      tags={deviceTags(device)}
      related={
        <div className="flex flex-wrap gap-3 text-sm">
          <Link
            href={`/ports?device=${device.slug}`}
            className="rounded-md border border-primary/50 bg-primary/10 px-3 py-1.5 font-medium text-primary hover:bg-primary/20"
          >
            在移植区筛选 {device.name}（{relatedPorts.length} 条）
          </Link>
          <Link
            href={`/hans?device=${device.slug}`}
            className="rounded-md border border-primary/50 bg-primary/10 px-3 py-1.5 font-medium text-primary hover:bg-primary/20"
          >
            在汉化组筛选 {device.name}（{relatedHans.length} 条）
          </Link>
        </div>
      }
    />
  );
}

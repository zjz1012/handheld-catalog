import { portShots, videoCovers } from "./covers";
import { devices } from "./devices";
import { hansEntries, hansGroups } from "./hans";
import { ports } from "./ports";
import type { Device, HansEntry, PortEntry, SearchHit, VideoRef } from "./types";

export type {
  Device,
  DeviceKind,
  FileNeed,
  HansEntry,
  HansGroup,
  HansKind,
  HansStatus,
  OsFamily,
  PortEntry,
  PortStatus,
  SearchHit,
  SectionId,
  VideoRef,
} from "./types";

export { devices, hansEntries, hansGroups, ports };
export { portShots, videoCovers };

export const collectedOn = "2026-12-24";

const backgroundVideos: VideoRef[] = [
  {
    bvid: "BV1WD1FzMEhh",
    title: "Switch 2原生移植大爆发！12个项目大盘点！",
    author: "知喵~",
    published: "2026-11-25",
    url: "https://www.bilibili.com/video/BV1WD1FzMEhh/",
    why: "盘点 Switch 2 跨平台运行项目，作为移植区的背景资料。",
  },
  {
    bvid: "BV1V2yizXES2",
    title: "买开源掌机总纠结？我给659台掌机做了个选机工具箱，十一月大更新！",
    author: "知喵~",
    published: "2026-11-26",
    url: "https://www.bilibili.com/video/BV1V2yizXES2/",
    why: "掌机选机背景资料，可和机型库对照。",
  },
];

export const videos: VideoRef[] = dedupeVideos([
  ...ports.flatMap((port) => port.videos),
  ...hansEntries.flatMap((entry) => entry.videos),
  ...backgroundVideos,
]);

function dedupeVideos(items: VideoRef[]) {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.bvid)) return false;
    seen.add(item.bvid);
    return true;
  });
}

export function getDevice(slug: string) {
  return devices.find((device) => device.slug === slug);
}

export function getPort(slug: string) {
  return ports.find((port) => port.slug === slug);
}

export function getVideo(bvid: string) {
  return videos.find((video) => video.bvid === bvid);
}

export function portsForDevice(slug: string) {
  return ports.filter((port) => port.deviceSlugs.includes(slug));
}

export function getHansGroup(slug: string) {
  return hansGroups.find((group) => group.slug === slug);
}

export function getHansEntry(slug: string) {
  return hansEntries.find((entry) => entry.slug === slug);
}

export function hansForDevice(slug: string) {
  return hansEntries.filter((entry) => entry.deviceSlugs.includes(slug));
}

export function hansForGroup(slug: string) {
  return hansEntries.filter((entry) => entry.groupSlug === slug);
}

export function portTags(port: PortEntry) {
  return [
    port.kind,
    port.status,
    port.fileNeed,
    ...(port.dualScreenRelevant ? ["双屏"] : ["单屏"]),
    ...port.systems,
  ];
}

export function hansTags(entry: HansEntry) {
  const group = getHansGroup(entry.groupSlug);
  return [
    entry.kind,
    entry.status,
    ...(entry.dualScreenRelevant ? ["双屏"] : ["单屏"]),
    ...(group ? [group.name] : []),
    ...entry.systems,
  ];
}

export function deviceTags(device: Device) {
  return [
    device.group === "opensource" ? "开源掌机" : "游戏硬件",
    device.dualScreen ? "双屏" : "单屏",
    ...device.os,
    ...device.systems,
  ];
}

export function videoCover(bvid: string) {
  return videoCovers[bvid];
}

export function firstVideoCover(items: VideoRef[]) {
  for (const item of items) {
    const cover = videoCovers[item.bvid];
    if (cover) return cover;
  }
  return undefined;
}

export function portCover(port: PortEntry) {
  return portShots[port.slug] ?? firstVideoCover(port.videos);
}

export function hansCover(entry: HansEntry) {
  return firstVideoCover(entry.videos);
}

export function deviceCover(device: Device) {
  const relatedPorts = ports.filter(
    (port) => port.deviceSlugs.includes(device.slug) && Boolean(portCover(port)),
  );
  if (relatedPorts.length > 0) {
    let hash = 0;
    for (const char of device.slug) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
    return portCover(relatedPorts[hash % relatedPorts.length]);
  }
  const relatedHans = hansEntries.filter(
    (entry) => entry.deviceSlugs.includes(device.slug) && Boolean(hansCover(entry)),
  );
  if (relatedHans.length === 0) return undefined;
  let hash = 0;
  for (const char of device.slug) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hansCover(relatedHans[hash % relatedHans.length]);
}

export function searchCatalog(query: string): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const hits: SearchHit[] = [];

  for (const port of ports) {
    const hay = `${port.title} ${port.originalTitle} ${port.summary} ${port.porter}`.toLowerCase();
    if (hay.includes(q)) {
      hits.push({
        href: `/ports/${port.slug}`,
        title: port.title,
        kind: "移植区",
        summary: port.summary,
      });
    }
  }

  for (const entry of hansEntries) {
    const group = getHansGroup(entry.groupSlug);
    const hay = `${entry.title} ${entry.summary} ${group?.name ?? ""}`.toLowerCase();
    if (hay.includes(q)) {
      hits.push({
        href: `/hans/${entry.slug}`,
        title: entry.title,
        kind: "汉化组",
        summary: entry.summary,
      });
    }
  }

  for (const group of hansGroups) {
    const hay = `${group.name} ${group.focus} ${group.summary}`.toLowerCase();
    if (hay.includes(q)) {
      hits.push({
        href: `/groups/${group.slug}`,
        title: group.name,
        kind: "汉化组",
        summary: group.summary,
      });
    }
  }

  for (const device of devices) {
    const hay = `${device.name} ${device.brand} ${device.chip} ${device.summary}`.toLowerCase();
    if (hay.includes(q)) {
      hits.push({
        href: `/devices/${device.slug}`,
        title: device.name,
        kind: "机型库",
        summary: device.summary,
      });
    }
  }

  for (const video of videos) {
    const hay = `${video.title} ${video.author} ${video.why} ${video.bvid}`.toLowerCase();
    if (hay.includes(q)) {
      hits.push({
        href: `/videos/${video.bvid}`,
        title: video.title,
        kind: "实测视频",
        summary: video.why,
      });
    }
  }

  return hits.slice(0, 40);
}

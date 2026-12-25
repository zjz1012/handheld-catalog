import devicesJson from "./generated/devices.json";
import hansEntriesJson from "./generated/hans-entries.json";
import newHans1Json from "./generated/new-hans-1.json";
import newHans2Json from "./generated/new-hans-2.json";
import newHans3Json from "./generated/new-hans-3.json";
import newHans4Json from "./generated/new-hans-4.json";
import newHans5Json from "./generated/new-hans-5.json";
import newHans6Json from "./generated/new-hans-6.json";
import newHans7Json from "./generated/new-hans-7.json";
import newHans8Json from "./generated/new-hans-8.json";
import newHans9Json from "./generated/new-hans-9.json";
import newHans10Json from "./generated/new-hans-10.json";
import hansGroupsJson from "./generated/hans-groups.json";
import metaJson from "./generated/meta.json";
import portsJson from "./generated/ports.json";
import newPorts1Json from "./generated/new-ports-1.json";
import newPorts2Json from "./generated/new-ports-2.json";
import newPorts3Json from "./generated/new-ports-3.json";
import newPorts4Json from "./generated/new-ports-4.json";
import newPorts5Json from "./generated/new-ports-5.json";
import newPorts6Json from "./generated/new-ports-6.json";
import type { Device, HansEntry, HansGroup, PortEntry, SearchHit, VideoRef } from "./types";

export { GAME_GENRES } from "./types";
export type {
  Device,
  DeviceKind,
  FileNeed,
  GameGenre,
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

export const devices = devicesJson as Device[];
export const hansEntries = [
  ...(newHans1Json as HansEntry[]),
  ...(newHans2Json as HansEntry[]),
  ...(newHans3Json as HansEntry[]),
  ...(newHans4Json as HansEntry[]),
  ...(newHans5Json as HansEntry[]),
  ...(newHans6Json as HansEntry[]),
  ...(newHans7Json as HansEntry[]),
  ...(newHans8Json as HansEntry[]),
  ...(newHans9Json as HansEntry[]),
  ...(newHans10Json as HansEntry[]),
  ...(hansEntriesJson as HansEntry[]),
];
export const hansGroups = hansGroupsJson as HansGroup[];
export const ports = [
  ...(newPorts1Json as PortEntry[]),
  ...(newPorts2Json as PortEntry[]),
  ...(newPorts3Json as PortEntry[]),
  ...(newPorts4Json as PortEntry[]),
  ...(newPorts5Json as PortEntry[]),
  ...(newPorts6Json as PortEntry[]),
  ...(portsJson as PortEntry[]),
];

export const collectedOn = metaJson.collectedOn;

const backgroundVideos = metaJson.backgroundVideos as VideoRef[];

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
  for (const video of videos) {
    if (video.bvid === bvid) return video.coverUrl;
  }
  return undefined;
}

export function firstVideoCover(items: VideoRef[]) {
  for (const item of items) {
    if (item.coverUrl) return item.coverUrl;
  }
  return undefined;
}

export function portCover(port: PortEntry) {
  return port.coverUrl ?? firstVideoCover(port.videos);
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

export function relatedCrossEntries(title: string, excludeHref: string, limit = 6) {
  const base = title
    .replace(/（[^）]*）|\([^)]*\)|\[[^\]]*\]|【[^】]*】/g, "")
    .replace(/(switch|3ds|nds|psv|psp|gba|gbc|ps2|ps1|sfc|fc|autorun|portmaster|移植版?|汉化版?|完全版?|中文版?|重制版?|remastered|hd|3d|pc|掌机版?)/gi, "")
    .replace(/[\s·\-—:：!！?？~～+]+/g, "")
    .toLowerCase();
  if (base.length < 2) return [];
  const prefix = base.slice(0, Math.min(6, base.length));

  const out: Array<{ href: string; title: string; badge: string; sub: string; coverUrl?: string; artKey: string }> = [];
  for (const p of ports) {
    const href = `/ports/${p.slug}`;
    if (href === excludeHref) continue;
    const norm = `${p.title} ${p.originalTitle}`.replace(/[\s·\-—:：!！?？~～+]+/g, "").toLowerCase();
    if (norm.includes(prefix)) {
      out.push({
        href,
        title: p.title,
        badge: "移植",
        sub: p.systems[0] || p.kind,
        coverUrl: portCover(p),
        artKey: p.slug,
      });
      if (out.length >= limit) return out;
    }
  }
  for (const h of hansEntries) {
    const href = `/hans/${h.slug}`;
    if (href === excludeHref) continue;
    const norm = h.title.replace(/[\s·\-—:：!！?？~～+]+/g, "").toLowerCase();
    if (norm.includes(prefix)) {
      out.push({
        href,
        title: h.title,
        badge: "汉化",
        sub: h.systems[0] || h.kind,
        coverUrl: hansCover(h),
        artKey: h.slug,
      });
      if (out.length >= limit) return out;
    }
  }
  return out;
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

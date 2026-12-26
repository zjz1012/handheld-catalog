import {
  getHansEntry,
  getHansGroup,
  getPort,
  hansCover,
  portCover,
} from "@/data/catalog";
import type { HansEntry, HansStatus, PortEntry, PortStatus } from "@/data/types";

export type HomeRef = {
  kind: "port" | "hans";
  slug: string;
};

export type HomeConfig = {
  spotlight: HomeRef[];
  ports: string[];
  hans: string[];
};

export type HomeFeature = {
  href: string;
  title: string;
  kicker: string;
  summary: string;
  status: PortStatus | HansStatus;
  coverUrl?: string;
};

export const HOME_LIMITS = {
  spotlight: 3,
  ports: 8,
  hans: 8,
} as const;

export const defaultHomeConfig: HomeConfig = {
  spotlight: [
    { kind: "hans", slug: "bananaos-zh-cn" },
    { kind: "port", slug: "hollowknight" },
    { kind: "port", slug: "3ds-dual-screen" },
  ],
  ports: [],
  hans: [],
};

export function normalizeHomeConfig(value: unknown): HomeConfig {
  const raw = value && typeof value === "object" ? (value as Partial<HomeConfig>) : {};
  const spotlight = Array.isArray(raw.spotlight)
    ? raw.spotlight
        .filter((item): item is HomeRef => {
          if (!item || typeof item !== "object") return false;
          const ref = item as HomeRef;
          return (ref.kind === "port" || ref.kind === "hans") && typeof ref.slug === "string" && ref.slug.length > 0;
        })
        .slice(0, HOME_LIMITS.spotlight)
    : [];
  const ports = Array.isArray(raw.ports)
    ? raw.ports.filter((slug): slug is string => typeof slug === "string" && slug.length > 0).slice(0, HOME_LIMITS.ports)
    : [];
  const hans = Array.isArray(raw.hans)
    ? raw.hans.filter((slug): slug is string => typeof slug === "string" && slug.length > 0).slice(0, HOME_LIMITS.hans)
    : [];
  return {
    spotlight: spotlight.length > 0 ? spotlight : defaultHomeConfig.spotlight,
    ports,
    hans,
  };
}

export function featureFromRef(ref: HomeRef): HomeFeature | null {
  if (ref.kind === "port") {
    const port = getPort(ref.slug);
    if (!port) return null;
    return {
      href: `/ports/${port.slug}`,
      title: port.title,
      kicker: `移植区 · ${port.kind}`,
      summary: port.summary,
      status: port.status,
      coverUrl: portCover(port),
    };
  }
  const entry = getHansEntry(ref.slug);
  if (!entry) return null;
  const group = getHansGroup(entry.groupSlug);
  return {
    href: `/hans/${entry.slug}`,
    title: entry.title,
    kicker: `汉化组 · ${group?.name ?? entry.kind}`,
    summary: entry.summary,
    status: entry.status,
    coverUrl: hansCover(entry),
  };
}

export function resolveHome(config: HomeConfig) {
  const spotlight = config.spotlight.map(featureFromRef).filter((item): item is HomeFeature => Boolean(item));
  const pickedPorts = config.ports.map((slug) => getPort(slug)).filter((item): item is PortEntry => Boolean(item));
  const pickedHans = config.hans.map((slug) => getHansEntry(slug)).filter((item): item is HansEntry => Boolean(item));
  return { spotlight, pickedPorts, pickedHans };
}

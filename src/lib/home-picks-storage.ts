import type { HomeConfig, HomeRef } from "@/data/home";

function normalizeStoredConfig(value: unknown): HomeConfig | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Partial<HomeConfig>;
  const spotlight = Array.isArray(raw.spotlight)
    ? raw.spotlight.filter((item): item is HomeRef => {
        if (!item || typeof item !== "object") return false;
        const ref = item as HomeRef;
        return (ref.kind === "port" || ref.kind === "hans") && typeof ref.slug === "string" && ref.slug.length > 0;
      })
    : [];
  const ports = Array.isArray(raw.ports) ? raw.ports.filter((slug): slug is string => typeof slug === "string" && slug.length > 0) : [];
  const hans = Array.isArray(raw.hans) ? raw.hans.filter((slug): slug is string => typeof slug === "string" && slug.length > 0) : [];
  if (spotlight.length === 0) return null;
  return { spotlight: spotlight.slice(0, 3), ports: ports.slice(0, 8), hans: hans.slice(0, 8) };
}

export const HOME_PICKS_KEY = "handheld_home_picks";
export const HOME_PREVIEW_KEY = "handheld_home_preview";
export const HOME_PICKS_EVENT = "handheld-home-picks";

export type HomePreviewCard = {
  slug: string;
  title: string;
  kind: string;
  status: string;
  originalTitle?: string;
  coverUrl?: string;
};

export type HomePreview = {
  spotlight: Array<{
    href: string;
    title: string;
    kicker: string;
    summary: string;
    status: string;
    coverUrl?: string;
  }>;
  pickedPorts: HomePreviewCard[];
  pickedHans: HomePreviewCard[];
};

export function readLocalHomePicks(): HomeConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(HOME_PICKS_KEY);
    if (!raw) return null;
    return normalizeStoredConfig(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function readLocalHomePreview(): HomePreview | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(HOME_PREVIEW_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as HomePreview;
    if (!parsed || !Array.isArray(parsed.spotlight) || !Array.isArray(parsed.pickedPorts)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeLocalHomePreview(config: HomeConfig, preview: HomePreview) {
  window.localStorage.setItem(HOME_PICKS_KEY, JSON.stringify(config));
  window.localStorage.setItem(HOME_PREVIEW_KEY, JSON.stringify(preview));
  window.dispatchEvent(new Event(HOME_PICKS_EVENT));
}

export function clearLocalHomePicks() {
  window.localStorage.removeItem(HOME_PICKS_KEY);
  window.localStorage.removeItem(HOME_PREVIEW_KEY);
  window.dispatchEvent(new Event(HOME_PICKS_EVENT));
}

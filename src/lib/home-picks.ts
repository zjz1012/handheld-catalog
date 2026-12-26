import {
  getHansEntry,
  getHansGroup,
  getPort,
  hansCover,
  portCover,
} from "@/data/catalog";
import { featureFromRef, normalizeHomeConfig, type HomeConfig } from "@/data/home";
import {
  writeLocalHomePreview,
  type HomePreview,
} from "@/lib/home-picks-storage";
import { getToy, toySupports } from "@/lib/toy";

export {
  HOME_PICKS_EVENT,
  HOME_PICKS_KEY,
  HOME_PREVIEW_KEY,
  clearLocalHomePicks,
  readLocalHomePicks,
  readLocalHomePreview,
  type HomePreview,
  type HomePreviewCard,
} from "@/lib/home-picks-storage";

const CLOUD_SPOTLIGHT = "home_spotlight";
const CLOUD_PORTS = "home_ports";
const CLOUD_HANS = "home_hans";

export function buildHomePreview(config: HomeConfig): HomePreview {
  return {
    spotlight: config.spotlight.map(featureFromRef).filter((item): item is NonNullable<typeof item> => Boolean(item)),
    pickedPorts: config.ports
      .map((slug) => getPort(slug))
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .map((port) => ({
        slug: port.slug,
        title: port.title,
        kind: port.kind,
        status: port.status,
        originalTitle: port.originalTitle,
        coverUrl: portCover(port),
      })),
    pickedHans: config.hans
      .map((slug) => getHansEntry(slug))
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .map((entry) => ({
        slug: entry.slug,
        title: entry.title,
        kind: getHansGroup(entry.groupSlug)?.name ?? entry.kind,
        status: entry.status,
        coverUrl: hansCover(entry),
      })),
  };
}

export function writeLocalHomePicks(config: HomeConfig) {
  const preview = buildHomePreview(config);
  writeLocalHomePreview(config, preview);
  return preview;
}

function encodeRefs(config: HomeConfig) {
  return config.spotlight.map((item) => `${item.kind}:${item.slug}`).join(",");
}

function decodeRefs(raw: string) {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => {
      const [kind, slug] = item.split(":");
      return { kind, slug };
    });
}

export async function saveCloudHomePicks(config: HomeConfig) {
  const toy = getToy();
  if (!toy?.setCloudStorage || !(await toySupports("setCloudStorage"))) return false;
  const payload = {
    [CLOUD_SPOTLIGHT]: encodeRefs(config),
    [CLOUD_PORTS]: config.ports.join(","),
    [CLOUD_HANS]: config.hans.join(","),
  };
  for (const value of Object.values(payload)) {
    if (new TextEncoder().encode(value).length > 1024) {
      throw new Error("选题内容超出云存储长度");
    }
  }
  await toy.setCloudStorage(payload);
  return true;
}

export async function readCloudHomePicks(): Promise<HomeConfig | null> {
  const toy = getToy();
  if (!toy?.getCloudStorage || !(await toySupports("getCloudStorage"))) return null;
  const data = await toy.getCloudStorage([CLOUD_SPOTLIGHT, CLOUD_PORTS, CLOUD_HANS]);
  if (!data[CLOUD_SPOTLIGHT] && !data[CLOUD_PORTS] && !data[CLOUD_HANS]) return null;
  return normalizeHomeConfig({
    spotlight: decodeRefs(data[CLOUD_SPOTLIGHT] || ""),
    ports: (data[CLOUD_PORTS] || "").split(",").filter(Boolean),
    hans: (data[CLOUD_HANS] || "").split(",").filter(Boolean),
  });
}

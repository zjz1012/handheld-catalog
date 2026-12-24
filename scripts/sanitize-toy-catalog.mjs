import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const sourceDir = path.join(root, "src/data/generated");
const outDir = path.join(root, "toy/generated");

const dropPattern =
  /(破解版|系统破解|无卡破解|需要破解|汉化破解|破解完成|完全破解|盗版|洗白|百度\s*\+\s*夸克|百度网盘|网盘求盘|【服务】|沙雕|希特勒|Nazi Zombies|超真实麻将同窗会|可调教|虐杀原形2|血腥世界|异世界自杀小队|想要的话私信找我)/i;

const phraseReplacements = [
  ["图鉴不提供汉化补丁、ROM 或网盘链接。", "本图鉴只整理公开视频和作品信息。"],
  ["图鉴不提供安装包、网盘或补丁。", "本图鉴只整理公开视频和作品信息。"],
  ["图鉴不提供安装包或网盘。", "本图鉴只整理公开视频和作品信息。"],
  ["图鉴不提供 ROM 或补丁。", "本图鉴只整理公开视频和作品信息。"],
  ["【汉化资源分享】", ""],
  ["汉化资源分享", ""],
  ["资源包", ""],
  ["破解", "解开"],
  ["网盘", ""],
  ["盗版", ""],
  ["百度网盘", ""],
  ["夸克", ""],
];

const preservedKeys = new Set([
  "slug",
  "bvid",
  "url",
  "coverUrl",
  "groupSlug",
  "deviceSlugs",
  "published",
  "updated",
  "collectedOn",
]);

function readJson(name) {
  return JSON.parse(fs.readFileSync(path.join(sourceDir, name), "utf8"));
}

function writeJson(name, value) {
  fs.writeFileSync(path.join(outDir, name), `${JSON.stringify(value)}\n`);
}

function rewriteText(text) {
  let next = text;
  for (const [from, to] of phraseReplacements) next = next.split(from).join(to);
  return next.replace(/[ \t]{2,}/g, " ").replace(/，{2,}/g, "，").trim();
}

function rewriteValue(value, key = "") {
  if (preservedKeys.has(key)) return value;
  if (typeof value === "string") return rewriteText(value);
  if (Array.isArray(value)) return value.map((item) => rewriteValue(item, key));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([childKey, item]) => [childKey, rewriteValue(item, childKey)]));
  }
  return value;
}

function entryBlob(entry) {
  const parts = [entry.title, entry.summary, entry.originalTitle, entry.porter];
  for (const video of entry.videos ?? []) {
    parts.push(video.title, video.author, video.why);
  }
  for (const note of entry.notes ?? []) parts.push(note);
  return parts.filter(Boolean).join("\n");
}

function sanitizeEntry(entry) {
  const next = rewriteValue(entry);
  if (typeof next.coverUrl === "string" && next.coverUrl.includes("raw.githubusercontent.com")) {
    next.coverUrl = "";
  }
  if (Array.isArray(entry.videos)) {
    next.videos = entry.videos.map((video) => {
      const cleaned = rewriteValue(video);
      if (/网盘|百度|夸克|破解|盗版/.test(video.author ?? "")) cleaned.author = "公开作者";
      return cleaned;
    });
  }
  return next;
}

fs.mkdirSync(outDir, { recursive: true });

const ports = readJson("ports.json");
const hansEntries = readJson("hans-entries.json");
const hansGroups = readJson("hans-groups.json");
const devices = readJson("devices.json");
const meta = readJson("meta.json");

const keptPorts = ports.filter((entry) => !dropPattern.test(entryBlob(entry))).map(sanitizeEntry);
const keptHans = hansEntries.filter((entry) => !dropPattern.test(entryBlob(entry))).map(sanitizeEntry);

writeJson("ports.json", keptPorts);
writeJson("hans-entries.json", keptHans);
writeJson("hans-groups.json", hansGroups.map(sanitizeEntry));
writeJson("devices.json", devices.map(sanitizeEntry));
writeJson("meta.json", sanitizeEntry(meta));

const cleanGroups = hansGroups.map(sanitizeEntry);
const groupNameMap = new Map(cleanGroups.map((g) => [g.slug, g.name]));
const coverOfPort = (p) => p.coverUrl || p.videos?.[0]?.coverUrl || "";
const coverOfHans = (h) => h.videos?.[0]?.coverUrl || "";

const spotlightEntry = keptHans.find((h) => h.slug === "bananaos-zh-cn") || keptHans[0];
const pickedPorts = [
  ...keptPorts.filter((p) => p.kind === "安卓原生移植" && p.videos?.length > 0 && coverOfPort(p)).slice(0, 4),
  ...keptPorts.filter((p) => p.kind !== "安卓原生移植" && p.videos?.length > 0 && coverOfPort(p)).slice(0, 4),
];
const pickedHans = keptHans.filter((h) => coverOfHans(h)).slice(0, 8);
const dualPorts = keptPorts.filter((p) => p.dualScreenRelevant).slice(0, 8);
const dualHans = keptHans.filter((h) => h.dualScreenRelevant).slice(0, 8);
const recent = [...keptPorts, ...keptHans]
  .sort((a, b) => (b.updated || "").localeCompare(a.updated || ""))
  .slice(0, 8)
  .map((item) => ({
    slug: item.slug,
    title: item.title,
    updated: item.updated,
    isHans: "groupSlug" in item,
  }));

const videoSet = new Set();
for (const p of keptPorts) for (const v of p.videos ?? []) videoSet.add(v.bvid);
for (const h of keptHans) for (const v of h.videos ?? []) videoSet.add(v.bvid);
for (const v of meta.backgroundVideos ?? []) videoSet.add(v.bvid);

writeJson("home-summary.json", {
  counts: {
    ports: keptPorts.length,
    hansGroups: cleanGroups.length,
    hansEntries: keptHans.length,
    devices: devices.length,
    videos: videoSet.size,
  },
  spotlightCover: spotlightEntry ? coverOfHans(spotlightEntry) : "",
  pickedPorts: pickedPorts.map((p) => ({
    slug: p.slug,
    title: p.title,
    kind: p.kind,
    status: p.status,
    originalTitle: p.originalTitle,
    coverUrl: coverOfPort(p),
  })),
  pickedHans: pickedHans.map((h) => ({
    slug: h.slug,
    title: h.title,
    subtitle: groupNameMap.get(h.groupSlug) || h.kind,
    status: h.status,
    kind: h.kind,
    coverUrl: coverOfHans(h),
  })),
  dualPorts: dualPorts.map((p) => ({
    slug: p.slug,
    title: p.title,
    status: p.status,
    originalTitle: p.originalTitle,
    coverUrl: coverOfPort(p),
  })),
  dualHans: dualHans.map((h) => ({
    slug: h.slug,
    title: h.title,
    status: h.status,
    kind: h.kind,
    coverUrl: coverOfHans(h),
  })),
  recent,
});

console.log(
  `toy catalog sanitized: ${keptPorts.length}/${ports.length} ports, ${keptHans.length}/${hansEntries.length} hans, dropped ${ports.length - keptPorts.length + hansEntries.length - keptHans.length}`,
);

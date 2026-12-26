import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const sourceDir = path.join(root, "src/data/generated");
const outDir = path.join(root, "toy/generated");
const atlasMapPath = path.join(outDir, "pm-atlas-map.json");
const atlasMap = fs.existsSync(atlasMapPath) ? JSON.parse(fs.readFileSync(atlasMapPath, "utf8")) : {};

const dropPattern =
  /(破解版|系统破解|无卡破解|需要破解|汉化破解|破解完成|完全破解|盗版|洗白|百度\s*\+\s*夸克|百度网盘|网盘求盘|【服务】|沙雕|希特勒|Nazi Zombies|超真实麻将同窗会|可调教|虐杀原形2|血腥世界|异世界自杀小队|想要的话私信找我|动物森友会|奋起日本|内置修改器|进击的巨人)/i;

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

const boilerplatePattern =
  /^(先在支持 PortMaster 的 Linux 掌机系统中安装该移植|商业游戏需自备正版|开源作品可按公开移植页直接运行|开源可直接运行，图鉴不提供游戏文件|先确认目标掌机系统和性能|先确认目标设备是安卓掌机|不同系统和内存的表现可能不同|条目状态以公开移植页和已匹配视频为准|公开视频只能说明当时那台机器|系统更新后建议复测|同名.*移植可能有多个民间版本|驱动.*系统版本变化后需要复测|需要玩家自备原版游戏数据|本图鉴只整理公开视频和作品信息|开源掌机能否直接运行，还要看系统和模拟器|面向 |公开视频标题：)/;

function stripBoilerplate(list) {
  if (!Array.isArray(list)) return list;
  return list.filter((item) => typeof item === "string" && (item.startsWith("公开架构：") || !boilerplatePattern.test(item)));
}

function sanitizeEntry(entry) {
  const next = rewriteValue(entry);
  if (typeof next.coverUrl === "string" && next.coverUrl.includes("raw.githubusercontent.com")) {
    next.coverUrl = atlasMap[next.slug] || "";
  }
  if (Array.isArray(next.requirements)) next.requirements = stripBoilerplate(next.requirements);
  if (Array.isArray(next.knownIssues)) next.knownIssues = stripBoilerplate(next.knownIssues);
  if (Array.isArray(next.notes)) next.notes = stripBoilerplate(next.notes);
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

const PORT_SHARDS = 6;
const HANS_SHARDS = 10;

const ports = readJson("ports.json");
const newPortShardsRaw = Array.from({ length: PORT_SHARDS }, (_, i) => {
  const f = `new-ports-${i + 1}.json`;
  return fs.existsSync(path.join(sourceDir, f)) ? readJson(f) : [];
});
const hansEntries = readJson("hans-entries.json");
const newHansShardsRaw = Array.from({ length: HANS_SHARDS }, (_, i) => {
  const f = `new-hans-${i + 1}.json`;
  return fs.existsSync(path.join(sourceDir, f)) ? readJson(f) : [];
});
const hansGroups = readJson("hans-groups.json");
const devices = readJson("devices.json");
const meta = readJson("meta.json");

const keptPorts = ports.filter((entry) => !dropPattern.test(entryBlob(entry))).map(sanitizeEntry);
const keptNewPortShards = newPortShardsRaw.map((chunk) =>
  chunk.filter((entry) => !dropPattern.test(entryBlob(entry))).map(sanitizeEntry),
);
const keptNewPorts = keptNewPortShards.flat();
const keptHans = hansEntries.filter((entry) => !dropPattern.test(entryBlob(entry))).map(sanitizeEntry);
const keptNewHansShards = newHansShardsRaw.map((chunk) =>
  chunk.filter((entry) => !dropPattern.test(entryBlob(entry))).map(sanitizeEntry),
);
const keptNewHans = keptNewHansShards.flat();

writeJson("ports.json", keptPorts);
writeJson("new-ports.json", keptNewPorts);
keptNewPortShards.forEach((chunk, i) => writeJson(`new-ports-${i + 1}.json`, chunk));
writeJson("hans-entries.json", keptHans);
writeJson("new-hans.json", keptNewHans);
keptNewHansShards.forEach((chunk, i) => writeJson(`new-hans-${i + 1}.json`, chunk));
writeJson("hans-groups.json", hansGroups.map(sanitizeEntry));
writeJson("devices.json", devices.map(sanitizeEntry));
writeJson("meta.json", sanitizeEntry(meta));

const allKeptPorts = [...keptNewPorts, ...keptPorts];
const allKeptHans = [...keptNewHans, ...keptHans];

const cleanGroups = hansGroups.map(sanitizeEntry);
const groupNameMap = new Map(cleanGroups.map((g) => [g.slug, g.name]));
const coverOfPort = (p) => p.coverUrl || p.videos?.[0]?.coverUrl || "";
const coverOfHans = (h) => h.videos?.[0]?.coverUrl || "";

const homePath = path.join(root, "content/home.json");
const homeConfig = fs.existsSync(homePath) ? JSON.parse(fs.readFileSync(homePath, "utf8")) : { spotlight: [], ports: [], hans: [] };
const portBySlug = new Map(allKeptPorts.map((entry) => [entry.slug, entry]));
const hansBySlug = new Map(allKeptHans.map((entry) => [entry.slug, entry]));

function featureFromRef(ref) {
  if (!ref || (ref.kind !== "port" && ref.kind !== "hans") || typeof ref.slug !== "string") return null;
  if (ref.kind === "port") {
    const port = portBySlug.get(ref.slug);
    if (!port) return null;
    return {
      href: `/ports/${port.slug}`,
      title: port.title,
      kicker: `移植区 · ${port.kind}`,
      summary: port.summary,
      status: port.status,
      coverUrl: coverOfPort(port),
    };
  }
  const entry = hansBySlug.get(ref.slug);
  if (!entry) return null;
  return {
    href: `/hans/${entry.slug}`,
    title: entry.title,
    kicker: `汉化组 · ${groupNameMap.get(entry.groupSlug) || entry.kind}`,
    summary: entry.summary,
    status: entry.status,
    coverUrl: coverOfHans(entry),
  };
}

const spotlight = (Array.isArray(homeConfig.spotlight) ? homeConfig.spotlight : [])
  .map(featureFromRef)
  .filter(Boolean)
  .slice(0, 3);
const spotlightEntry = keptHans.find((h) => h.slug === "bananaos-zh-cn") || keptHans[0];
const pickedPorts = (Array.isArray(homeConfig.ports) ? homeConfig.ports : [])
  .map((slug) => portBySlug.get(slug))
  .filter(Boolean)
  .slice(0, 8);
const pickedHans = (Array.isArray(homeConfig.hans) ? homeConfig.hans : [])
  .map((slug) => hansBySlug.get(slug))
  .filter(Boolean)
  .slice(0, 8);
const dualPorts = keptPorts.filter((p) => p.dualScreenRelevant).slice(0, 8);
const dualHans = keptHans.filter((h) => h.dualScreenRelevant).slice(0, 8);
const recent = [...allKeptPorts, ...allKeptHans]
  .sort((a, b) => (b.updated || "").localeCompare(a.updated || ""))
  .slice(0, 8)
  .map((item) => ({
    slug: item.slug,
    title: item.title,
    updated: item.updated,
    isHans: "groupSlug" in item,
  }));

const videoSet = new Set();
for (const p of allKeptPorts) for (const v of p.videos ?? []) videoSet.add(v.bvid);
for (const h of allKeptHans) for (const v of h.videos ?? []) videoSet.add(v.bvid);
for (const v of meta.backgroundVideos ?? []) videoSet.add(v.bvid);

const genreCountMap = new Map();
for (const item of [...allKeptPorts, ...allKeptHans]) {
  for (const g of item.genres ?? ["其他佳作"]) {
    genreCountMap.set(g, (genreCountMap.get(g) || 0) + 1);
  }
}
const genreOrder = [
  "RPG 角色扮演",
  "动作平台",
  "策略战棋",
  "文字冒险",
  "射击弹幕",
  "格斗竞技",
  "竞速体育",
  "模拟休闲",
  "其他佳作",
];
const genreCounts = genreOrder
  .map((name) => ({ name, count: genreCountMap.get(name) || 0 }))
  .filter((x) => x.count > 0);

writeJson("home-summary.json", {
  counts: {
    ports: allKeptPorts.length,
    hansGroups: cleanGroups.length,
    hansEntries: allKeptHans.length,
    devices: devices.length,
    videos: videoSet.size,
  },
  genreCounts,
  spotlight,
  spotlightCover: spotlight[0]?.coverUrl || (spotlightEntry ? coverOfHans(spotlightEntry) : ""),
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

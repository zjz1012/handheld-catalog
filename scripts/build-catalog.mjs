import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const outDir = path.join(root, "src/data/generated");

function readDir(dir) {
  const full = path.join(root, dir);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full)
    .filter((name) => name.endsWith(".json"))
    .sort()
    .map((name) => JSON.parse(fs.readFileSync(path.join(full, name), "utf8")));
}

function writeJson(name, value) {
  fs.writeFileSync(path.join(outDir, name), `${JSON.stringify(value)}\n`);
}

const portTuningPattern = /(测试|beta|alpha|demo|试玩|预览|折腾|掉帧|卡顿|未完成|早期|实验|开发版)/i;
const hansMaintainPattern = /(更新|修复|维护|v\d+\.\d+|完善版|修正|补全|特供|重制版)/i;
const hansTestingPattern = /(测试|试玩|开坑|预览|进度|招募|先导|pv|预告|demo|体验版|汉化中|筹备|内测)/i;

// 64-bit ARM Linux handhelds with GPU that support PortMaster
const linuxPortMasterHandhelds = [
  "rg35xx-h",
  "rg35xx-plus",
  "rg35xx-sp",
  "rg34xx-sp",
  "rg34xx",
  "rg28xx",
  "rg40xx-h",
  "rg40xx-v",
  "rgcubexx",
  "rg353",
  "rg-ds",
  "powkiddy-x55",
  "powkiddy-rgb30",
  "rg-arc-d",
  "r36s",
  "trimui-smart-pro",
  "trimui-brick",
];

// All Linux retro handhelds (including Miyoo Mini Plus, which runs retro emulators but NOT PortMaster)
const linuxRetroHandhelds = [...linuxPortMasterHandhelds, "miyoo-mini-plus"];

// Pure Android handhelds
const androidHandhelds = [
  "retroid-pocket-5",
  "retroid-pocket-mini",
  "retroid-pocket-4-pro",
  "ayn-odin-2",
  "ayn-thor",
  "ayaneo-pocket-s",
  "ayaneo-pocket-ds",
  "mangmi-air-x-pro",
];

const pcHandhelds = ["steam-deck", "rog-ally", "ayaneo-flip-1s-ds"];
const linuxPortSet = new Set(linuxPortMasterHandhelds);
const androidSet = new Set(androidHandhelds);
const linuxRetroSystems = new Set(["FC", "SFC", "GBA", "GBC", "GB", "MD", "PS1", "街机", "PCE", "GG", "WS", "NGP"]);

const pmAvailMapPath = path.join(root, "content/pm-avail-map.json");
const pmAvailMap = fs.existsSync(pmAvailMapPath)
  ? JSON.parse(fs.readFileSync(pmAvailMapPath, "utf8"))
  : {};

function expandPortDeviceSlugs(entry) {
  const raw = new Set(entry.deviceSlugs ?? []);
  const systemsText = (entry.systems ?? []).join(" ");
  const reqText = (entry.requirements ?? []).join(" ");
  const titleText = `${entry.title ?? ""} ${entry.originalTitle ?? ""}`;

  // 1. Android native ports: strictly Android handhelds only (exclude Linux, RG DS, PC, original consoles)
  if (entry.kind === "安卓原生移植") {
    return [...androidHandhelds];
  }

  // 2. PortMaster ports: use official PortMaster per-device availability map first
  if (entry.kind === "PortMaster 移植") {
    const official = pmAvailMap[entry.slug];
    if (Array.isArray(official) && official.length > 0) {
      return [...official];
    }
    const x86Only = /x86_64/i.test(reqText) && !/aarch64|armhf/i.test(reqText);
    if (x86Only) return ["steam-deck", "rog-ally"];
    const fallback = new Set(linuxPortMasterHandhelds);
    if (/armhf/i.test(reqText)) fallback.add("miyoo-mini-plus");
    if (/x86_64/i.test(reqText)) {
      fallback.add("steam-deck");
      fallback.add("rog-ally");
    }
    return [...fallback];
  }

  // 3. Dual-screen emulation adaptation
  if (entry.kind === "双屏模拟适配") {
    return ["rg-ds", "ayn-thor", "ayaneo-pocket-ds", "ayaneo-flip-1s-ds"];
  }

  // 4. Original console native ports (3DS / NDS / PS Vita / Switch): preserve explicit console devices
  if (
    /3ds\s*原厂|nds\s*原厂|psv\s*原厂|ps\s*vita|switch\s*原厂|nintendo\s*switch/i.test(systemsText) ||
    ((raw.has("nintendo-3ds") || raw.has("ps-vita") || raw.has("nintendo-switch")) &&
      !raw.has("rg35xx-h") &&
      !raw.has("retroid-pocket-5"))
  ) {
    return [...raw];
  }

  // 5. Open-source engine / recompilation ports: distinguish PC vs Android vs Linux
  const isPcPort = /steam deck|rog ally|steamos|windows|pc/i.test(`${systemsText} ${titleText}`);
  const isAndroidPort = /android|安卓/i.test(systemsText) && !/linux/i.test(systemsText);
  if (isPcPort && !isAndroidPort) {
    return ["steam-deck", "rog-ally"];
  }
  if (isAndroidPort) {
    return [...androidHandhelds];
  }

  const out = new Set();
  for (const slug of raw) {
    if (slug === "miyoo-mini-plus" || slug === "nintendo-3ds" || slug === "nintendo-ds") continue;
    out.add(slug);
  }
  if ([...out].some((s) => linuxPortSet.has(s))) {
    for (const s of linuxPortMasterHandhelds) out.add(s);
  }
  if ([...out].some((s) => androidSet.has(s))) {
    for (const s of androidHandhelds) out.add(s);
  }
  if (out.size === 0) {
    return [...linuxPortMasterHandhelds];
  }
  return [...out];
}

function expandHansDeviceSlugs(entry) {
  const systems = entry.systems ?? [];
  const sysSet = new Set(systems);

  // Special system translation (e.g. BananaOS) keeps its explicit devices
  if (entry.kind === "系统汉化") {
    return [...new Set(entry.deviceSlugs ?? [])];
  }

  const out = new Set(entry.deviceSlugs ?? []);

  // Classic retro systems -> all Linux retro handhelds + Android handhelds
  if (systems.some((s) => linuxRetroSystems.has(s))) {
    for (const slug of linuxRetroHandhelds) out.add(slug);
    for (const slug of androidHandhelds) out.add(slug);
  }

  // NDS / 3DS dual-screen handling
  if (sysSet.has("NDS")) {
    out.add("nintendo-ds");
    out.add("nintendo-3ds");
    out.add("rg-ds");
    out.add("ayn-thor");
    out.add("ayaneo-pocket-ds");
    out.add("ayaneo-flip-1s-ds");
    for (const slug of androidHandhelds) out.add(slug);
  }

  if (sysSet.has("3DS")) {
    out.add("nintendo-3ds");
    out.add("ayn-thor");
    out.add("ayaneo-pocket-ds");
    out.add("ayaneo-flip-1s-ds");
    for (const slug of androidHandhelds) out.add(slug);
  }

  // Strictly enforce original Nintendo hardware boundaries:
  // Original Nintendo DS can ONLY run NDS and GBA (never 3DS, PS2, PSP, Switch, etc.)
  if (!sysSet.has("NDS") && !sysSet.has("GBA")) {
    out.delete("nintendo-ds");
  }
  if (sysSet.has("3DS") && !sysSet.has("NDS") && !sysSet.has("GBA")) {
    out.delete("nintendo-ds");
  }
  // Original Nintendo 3DS can ONLY run 3DS and NDS
  if (!sysSet.has("3DS") && !sysSet.has("NDS")) {
    out.delete("nintendo-3ds");
  }

  // PSV platform -> PS Vita original console
  if (sysSet.has("PSV")) {
    out.add("ps-vita");
  }
  if (!sysSet.has("PSV") && !sysSet.has("PSP") && !sysSet.has("PS1")) {
    out.delete("ps-vita");
  }

  // Switch platform -> Nintendo Switch original console
  if (sysSet.has("Switch")) {
    out.add("nintendo-switch");
  }
  if (!sysSet.has("Switch")) {
    out.delete("nintendo-switch");
  }

  // High-perf platforms (PS2/Switch/PSV/PSP/DC) -> Android + PC handhelds, exclude low-end Linux if not explicitly suited
  if (sysSet.has("PS2") || sysSet.has("Switch") || sysSet.has("PSV") || sysSet.has("PSP") || sysSet.has("DC")) {
    for (const slug of androidHandhelds) out.add(slug);
    for (const slug of pcHandhelds) out.add(slug);
  }

  return [...out];
}

function normalizePortStatus(entry) {
  const hasVideos = Array.isArray(entry.videos) && entry.videos.length > 0;
  if (entry.status === "可玩" || entry.status === "双屏适配") {
    return "实测可玩";
  }
  if (!hasVideos) {
    return "官方收录";
  }
  const text = [entry.title, ...(entry.videos ?? []).map((v) => v.title)].filter(Boolean).join(" ");
  if (portTuningPattern.test(text)) {
    return "需调优";
  }
  return "实测可玩";
}

function normalizeHansStatus(entry) {
  const text = [entry.title, ...(entry.videos ?? []).map((v) => v.title)].filter(Boolean).join(" ");
  if (entry.kind === "系统汉化" || hansMaintainPattern.test(text)) {
    return "更新维护";
  }
  if (hansTestingPattern.test(text)) {
    return "测试中";
  }
  return "已发布";
}

function normalizeDevice(device) {
  if (device.slug === "rgcubexx" && (!device.chip || device.chip === "UNKNOWN")) {
    return { ...device, chip: "全志 H700" };
  }
  if (device.slug === "rg-ds") {
    return { ...device, os: ["Linux"] };
  }
  return device;
}

fs.mkdirSync(outDir, { recursive: true });

const newBatchPath = path.join(root, "content/new-batch.json");
const newBatch = fs.existsSync(newBatchPath)
  ? JSON.parse(fs.readFileSync(newBatchPath, "utf8"))
  : { ports: [], hans: [] };
const newPortSlugs = new Set(newBatch.ports ?? []);
const newHansSlugs = new Set(newBatch.hans ?? []);

const allPorts = readDir("content/ports").map((entry) => ({
  ...entry,
  status: normalizePortStatus(entry),
  deviceSlugs: expandPortDeviceSlugs(entry),
}));

const hansGroups = readDir("content/groups").filter((group) => !group.slug.startsWith("author-"));
const validGroupSlugs = new Set(hansGroups.map((g) => g.slug));

const groupAutoRules = [
  ["sggg-team", /sggg汉化组/i],
  ["xinglong-team", /星龙八战士汉化组/i],
  ["jingyue-team", /镜月铃音汉化组/i],
  ["yuanli-team", /远离汉化组/i],
  ["mce-team", /mce汉化组/i],
  ["lianxie-team", /连携汉化组/i],
  ["muqiang-team", /木强汉化组/i],
  ["co-team", /\bco汉化组/i],
  ["pb-team", /\bpb汉化组/i],
  ["advance", /advance汉化组/i],
  ["modlogue", /modlogue|猫多乐/i],
  ["yishanhe", /翌山河汉化组/i],
  ["star-team", /星组汉化/i],
  ["tgb", /\btgb汉化/i],
];

function resolveHansGroupSlug(entry) {
  if (entry.groupSlug && entry.groupSlug !== "public-release" && validGroupSlugs.has(entry.groupSlug)) {
    return entry.groupSlug;
  }
  const txt = [entry.title, ...(entry.videos ?? []).map((v) => `${v.title ?? ""} ${v.author ?? ""}`)].join(" ");
  for (const [slug, re] of groupAutoRules) {
    if (validGroupSlugs.has(slug) && re.test(txt)) return slug;
  }
  return "public-release";
}

const allHansEntries = readDir("content/hans").map((entry) => ({
  ...entry,
  groupSlug: resolveHansGroupSlug(entry),
  status: normalizeHansStatus(entry),
  deviceSlugs: expandHansDeviceSlugs(entry),
}));

const ports = allPorts.filter((p) => !newPortSlugs.has(p.slug));
const newPorts = allPorts.filter((p) => newPortSlugs.has(p.slug));
const hansEntries = allHansEntries.filter((h) => !newHansSlugs.has(h.slug));
const newHansEntries = allHansEntries.filter((h) => newHansSlugs.has(h.slug));

const devices = readDir("content/devices").map(normalizeDevice);
const meta = JSON.parse(fs.readFileSync(path.join(root, "content/meta.json"), "utf8"));

const PORT_SHARDS = 6;
const HANS_SHARDS = 10;

function shardList(list, count) {
  const size = Math.ceil(list.length / count);
  return Array.from({ length: count }, (_, i) => list.slice(i * size, (i + 1) * size));
}

const portShards = shardList(newPorts, PORT_SHARDS);
const hansShards = shardList(newHansEntries, HANS_SHARDS);

writeJson("ports.json", ports);
writeJson("new-ports.json", newPorts);
portShards.forEach((chunk, i) => writeJson(`new-ports-${i + 1}.json`, chunk));
writeJson("hans-entries.json", hansEntries);
writeJson("new-hans.json", newHansEntries);
hansShards.forEach((chunk, i) => writeJson(`new-hans-${i + 1}.json`, chunk));
writeJson("hans-groups.json", hansGroups);
writeJson("devices.json", devices);
writeJson("meta.json", meta);

console.log(
  `catalog built: ${ports.length} ports (+${newPorts.length} new: ${portShards.map((c) => c.length).join("/")}), ${hansEntries.length} hans (+${newHansEntries.length} new: ${hansShards.map((c) => c.length).join("/")}), ${hansGroups.length} groups, ${devices.length} devices`,
);

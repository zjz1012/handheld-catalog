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

const linuxPortHandhelds = [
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
  "powkiddy-x55",
  "powkiddy-rgb30",
  "rg-arc-d",
  "r36s",
  "trimui-smart-pro",
  "trimui-brick",
];

const linuxRetroHandhelds = [...linuxPortHandhelds, "miyoo-mini-plus"];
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
const linuxRetroSystems = new Set(["FC", "SFC", "GBA", "GBC", "GB", "MD", "PS1", "街机", "PCE", "GG", "WS", "NGP"]);

function expandPortDeviceSlugs(entry) {
  const set = new Set(entry.deviceSlugs ?? []);
  if (
    set.has("rg35xx-h") ||
    set.has("rg353") ||
    set.has("r36s") ||
    entry.kind === "PortMaster 移植"
  ) {
    for (const slug of linuxPortHandhelds) set.add(slug);
  }
  if (set.has("retroid-pocket-5") || set.has("ayaneo-pocket-s") || entry.kind === "安卓原生移植") {
    for (const slug of androidHandhelds) set.add(slug);
  }
  return [...set];
}

function expandHansDeviceSlugs(entry) {
  const set = new Set(entry.deviceSlugs ?? []);
  const systems = entry.systems ?? [];
  if (
    set.has("rg35xx-h") ||
    set.has("rg353") ||
    systems.some((s) => linuxRetroSystems.has(s))
  ) {
    for (const slug of linuxRetroHandhelds) set.add(slug);
  }
  if (set.has("retroid-pocket-5") || set.has("ayaneo-pocket-s")) {
    for (const slug of androidHandhelds) set.add(slug);
  }
  return [...set];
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

const allHansEntries = readDir("content/hans").map((entry) => ({
  ...entry,
  groupSlug: validGroupSlugs.has(entry.groupSlug) ? entry.groupSlug : "public-release",
  status: normalizeHansStatus(entry),
  deviceSlugs: expandHansDeviceSlugs(entry),
}));

const ports = allPorts.filter((p) => !newPortSlugs.has(p.slug));
const newPorts = allPorts.filter((p) => newPortSlugs.has(p.slug));
const hansEntries = allHansEntries.filter((h) => !newHansSlugs.has(h.slug));
const newHansEntries = allHansEntries.filter((h) => newHansSlugs.has(h.slug));

const devices = readDir("content/devices").map(normalizeDevice);
const meta = JSON.parse(fs.readFileSync(path.join(root, "content/meta.json"), "utf8"));

writeJson("ports.json", ports);
writeJson("new-ports.json", newPorts);
writeJson("hans-entries.json", hansEntries);
writeJson("new-hans.json", newHansEntries);
writeJson("hans-groups.json", hansGroups);
writeJson("devices.json", devices);
writeJson("meta.json", meta);

console.log(
  `catalog built: ${ports.length} ports (+${newPorts.length} new), ${hansEntries.length} hans (+${newHansEntries.length} new), ${hansGroups.length} groups, ${devices.length} devices`,
);

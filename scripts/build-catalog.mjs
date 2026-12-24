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

fs.mkdirSync(outDir, { recursive: true });

const ports = readDir("content/ports").map((entry) => ({
  ...entry,
  status: normalizePortStatus(entry),
}));
const hansEntries = readDir("content/hans").map((entry) => ({
  ...entry,
  status: normalizeHansStatus(entry),
}));
const hansGroups = readDir("content/groups");
const devices = readDir("content/devices");
const meta = JSON.parse(fs.readFileSync(path.join(root, "content/meta.json"), "utf8"));

writeJson("ports.json", ports);
writeJson("hans-entries.json", hansEntries);
writeJson("hans-groups.json", hansGroups);
writeJson("devices.json", devices);
writeJson("meta.json", meta);

console.log(
  `catalog built: ${ports.length} ports, ${hansEntries.length} hans, ${hansGroups.length} groups, ${devices.length} devices`,
);

import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const errors = [];

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const bvidPattern = /^BV[0-9A-Za-z]+$/;
const blockedHost =
  /(pan\.baidu\.com|aliyundrive\.com|alipan\.com|quark\.cn|123pan\.com|lanzou|cowtransfer\.com|weiyun\.com|magnet:|ed2k:)/i;
const blockedFile = /\.(nes|sfc|smc|gb|gbc|gba|nds|3ds|cia|iso|cso|nsp|xci|nsp|zip|7z|rar)(?:$|\?)/i;

const portKinds = new Set(["PortMaster 移植", "开源引擎移植", "安卓原生移植", "双屏模拟适配"]);
const portStatuses = new Set(["可玩", "需调整", "双屏适配", "待复测"]);
const fileNeeds = new Set(["需自备正版文件", "开源可直接运行", "模拟器需自备游戏数据"]);
const hansKinds = new Set(["游戏汉化", "系统汉化", "汉化工具"]);
const hansStatuses = new Set(["已发布", "维护中", "进行中"]);
const deviceGroups = new Set(["opensource", "hardware"]);
const osFamilies = new Set(["Linux", "Android", "Windows", "SteamOS", "原厂系统"]);

function fail(file, message) {
  errors.push(`${file}: ${message}`);
}

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    fail(path.relative(root, file), `JSON 无法解析（${error.message}）`);
    return null;
  }
}

function listEntries(dir) {
  const full = path.join(root, dir);
  if (!fs.existsSync(full)) {
    fail(dir, "目录不存在");
    return [];
  }
  return fs
    .readdirSync(full)
    .filter((name) => name.endsWith(".json"))
    .sort()
    .map((name) => {
      const file = path.join(full, name);
      const value = readJson(file);
      return { file: path.relative(root, file), name, value };
    });
}

function walkStrings(value, visit) {
  if (typeof value === "string") visit(value);
  else if (Array.isArray(value)) value.forEach((item) => walkStrings(item, visit));
  else if (value && typeof value === "object") Object.values(value).forEach((item) => walkStrings(item, visit));
}

function checkBlocked(file, value) {
  walkStrings(value, (text) => {
    if (blockedHost.test(text) || blockedFile.test(text)) {
      fail(file, "不能收录网盘、ROM、补丁包或压缩包链接");
    }
  });
}

function requireString(file, value, key) {
  if (typeof value?.[key] !== "string" || value[key].trim() === "") fail(file, `缺少 ${key}`);
}

function requireStringArray(file, value, key) {
  if (!Array.isArray(value?.[key]) || value[key].some((item) => typeof item !== "string")) {
    fail(file, `${key} 必须是字符串数组`);
  }
}

function checkSlugFile(entry) {
  if (!entry.value) return;
  const expected = entry.name.replace(/\.json$/, "");
  if (entry.value.slug !== expected) fail(entry.file, `slug 必须和文件名一致，当前是 ${entry.value.slug}`);
  if (!slugPattern.test(expected)) fail(entry.file, "文件名只能用小写字母、数字和连字符");
}

function checkHttps(file, url, label) {
  if (typeof url !== "string" || !url.startsWith("https://")) fail(file, `${label} 必须是 https 链接`);
}

function checkVideos(file, videos, { required }) {
  if (!Array.isArray(videos)) {
    fail(file, "videos 必须是数组");
    return;
  }
  if (required && videos.length === 0) fail(file, "至少附一条可核对的 B 站视频");
  const seen = new Set();
  for (const video of videos) {
    if (!bvidPattern.test(video?.bvid ?? "")) fail(file, `视频 BV 号无效: ${video?.bvid ?? ""}`);
    if (seen.has(video?.bvid)) fail(file, `视频重复: ${video.bvid}`);
    seen.add(video?.bvid);
    requireString(file, video, "title");
    requireString(file, video, "author");
    requireString(file, video, "why");
    if (!datePattern.test(video?.published ?? "")) fail(file, `视频日期无效: ${video?.published ?? ""}`);
    if (video?.url !== `https://www.bilibili.com/video/${video?.bvid}/`) {
      fail(file, `视频链接必须是 https://www.bilibili.com/video/${video?.bvid}/`);
    }
    if (video?.coverUrl) checkHttps(file, video.coverUrl, "coverUrl");
  }
}

function checkSources(file, sources) {
  if (!Array.isArray(sources) || sources.length === 0) {
    fail(file, "至少写一条 sources，说明资料从哪来");
    return;
  }
  for (const source of sources) {
    requireString(file, source, "label");
    requireString(file, source, "detail");
  }
}

function checkDeviceRefs(file, slugs, devices) {
  if (!Array.isArray(slugs)) {
    fail(file, "deviceSlugs 必须是数组");
    return;
  }
  for (const slug of slugs) {
    if (!devices.has(slug)) fail(file, `机型不存在: ${slug}`);
  }
}

const devices = listEntries("content/devices");
const groups = listEntries("content/groups");
const ports = listEntries("content/ports");
const hans = listEntries("content/hans");
const deviceSlugs = new Set(devices.map((entry) => entry.value?.slug).filter(Boolean));
const groupSlugs = new Set(groups.map((entry) => entry.value?.slug).filter(Boolean));

for (const entry of devices) {
  checkSlugFile(entry);
  if (!entry.value) continue;
  checkBlocked(entry.file, entry.value);
  for (const key of ["name", "brand", "chip", "ram", "display", "summary"]) requireString(entry.file, entry.value, key);
  if (!deviceGroups.has(entry.value.group)) fail(entry.file, "group 只能是 opensource 或 hardware");
  if (typeof entry.value.dualScreen !== "boolean") fail(entry.file, "dualScreen 必须是 true 或 false");
  requireStringArray(entry.file, entry.value, "systems");
  requireStringArray(entry.file, entry.value, "notes");
  if (!Array.isArray(entry.value.os) || entry.value.os.some((item) => !osFamilies.has(item))) {
    fail(entry.file, "os 只能使用 Linux、Android、Windows、SteamOS、原厂系统");
  }
}

for (const entry of groups) {
  checkSlugFile(entry);
  if (!entry.value) continue;
  checkBlocked(entry.file, entry.value);
  for (const key of ["name", "focus", "summary"]) requireString(entry.file, entry.value, key);
  requireStringArray(entry.file, entry.value, "platforms");
}

for (const entry of ports) {
  checkSlugFile(entry);
  if (!entry.value) continue;
  checkBlocked(entry.file, entry.value);
  for (const key of ["title", "originalTitle", "porter", "summary"]) requireString(entry.file, entry.value, key);
  if (!portKinds.has(entry.value.kind)) fail(entry.file, "kind 不在允许列表里");
  if (!portStatuses.has(entry.value.status)) fail(entry.file, "status 不在允许列表里");
  if (!fileNeeds.has(entry.value.fileNeed)) fail(entry.file, "fileNeed 不在允许列表里");
  if (typeof entry.value.dualScreenRelevant !== "boolean") fail(entry.file, "dualScreenRelevant 必须是 true 或 false");
  if (!datePattern.test(entry.value.updated ?? "")) fail(entry.file, "updated 必须是 YYYY-MM-DD");
  requireStringArray(entry.file, entry.value, "requirements");
  requireStringArray(entry.file, entry.value, "knownIssues");
  requireStringArray(entry.file, entry.value, "systems");
  checkDeviceRefs(entry.file, entry.value.deviceSlugs, deviceSlugs);
  checkVideos(entry.file, entry.value.videos, { required: false });
  checkSources(entry.file, entry.value.sources);
  if (entry.value.coverUrl) checkHttps(entry.file, entry.value.coverUrl, "coverUrl");
}

for (const entry of hans) {
  checkSlugFile(entry);
  if (!entry.value) continue;
  checkBlocked(entry.file, entry.value);
  for (const key of ["title", "summary"]) requireString(entry.file, entry.value, key);
  if (!groupSlugs.has(entry.value.groupSlug)) fail(entry.file, `汉化组不存在: ${entry.value.groupSlug}`);
  if (!hansKinds.has(entry.value.kind)) fail(entry.file, "kind 不在允许列表里");
  if (!hansStatuses.has(entry.value.status)) fail(entry.file, "status 不在允许列表里");
  if (typeof entry.value.dualScreenRelevant !== "boolean") fail(entry.file, "dualScreenRelevant 必须是 true 或 false");
  if (!datePattern.test(entry.value.updated ?? "")) fail(entry.file, "updated 必须是 YYYY-MM-DD");
  requireStringArray(entry.file, entry.value, "requirements");
  requireStringArray(entry.file, entry.value, "notes");
  requireStringArray(entry.file, entry.value, "systems");
  checkDeviceRefs(entry.file, entry.value.deviceSlugs, deviceSlugs);
  checkVideos(entry.file, entry.value.videos, { required: true });
  checkSources(entry.file, entry.value.sources);
}

const metaFile = path.join(root, "content/meta.json");
const meta = readJson(metaFile);
if (meta) {
  if (!datePattern.test(meta.collectedOn ?? "")) fail("content/meta.json", "collectedOn 必须是 YYYY-MM-DD");
  checkVideos("content/meta.json", meta.backgroundVideos ?? [], { required: false });
  checkBlocked("content/meta.json", meta);
}

if (ports.length === 0 || hans.length === 0 || devices.length === 0 || groups.length === 0) {
  fail("content", "移植、汉化、组别和机型都不能为空");
}

if (errors.length > 0) {
  console.error(`发现 ${errors.length} 个问题`);
  for (const error of errors.slice(0, 50)) console.error(`- ${error}`);
  if (errors.length > 50) console.error(`还有 ${errors.length - 50} 个问题未列出`);
  process.exit(1);
}

console.log(
  `校验通过: ${ports.length} 条移植, ${hans.length} 条汉化, ${groups.length} 个组别, ${devices.length} 台机型`,
);

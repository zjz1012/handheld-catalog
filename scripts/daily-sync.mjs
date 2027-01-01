import { execFileSync, execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const repoRoot = path.resolve(import.meta.dirname, "..");
const newBatchPath = path.join(repoRoot, "content/new-batch.json");
const watchUpsPath = path.join(repoRoot, "content/watch-ups.json");
const zipPath = path.join(repoRoot, "toy/handheld-catalog-toy.zip");
const publishZipPath = path.join(repoRoot, "toy/publish/handheld-catalog-toy.zip");

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function getArg(name, fallback) {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
}
const hasFlag = (name) => process.argv.includes(`--${name}`);

const HOURS = Number(getArg("hours", "72"));
const MAX_PAGES = Number(getArg("pages", "20"));
const TOY_ID = getArg("toy-id", "69517854129152");
const NO_UPLOAD = hasFlag("no-upload");
const DO_PUSH = hasFlag("push");
const FORCE_PACK = hasFlag("force-pack");

const cutoffTs = Math.floor((Date.now() - HOURS * 3600 * 1000) / 1000);
const cutoffDate = new Date(cutoffTs * 1000).toISOString().slice(0, 10);

const PORT_KWS = [
  "PortMaster 移植",
  "开源掌机 移植",
  "Switch 移植",
  "3DS 移植",
  "PSV 移植",
  "安卓 原生移植",
  "静态重编译 移植",
];

const HANS_KWS = [
  "汉化发布",
  "汉化补丁 发布",
  "Switch 汉化发布",
  "3DS 汉化",
  "NDS 汉化",
  "PSP 汉化",
  "PS2 汉化",
  "GBA 汉化",
];

const REMAKE_KWS = [
  "民间重制 发布",
  "同人重制 发布",
  "HD2D 重制",
  "高清重制版 发布",
];

const NOISE_RE =
  /(仍未汉化|未汉化|搞笑日常|交流日常|沙雕|直播回放|开箱|教程|设置指南|转译器|模拟器发布|求资源|求助|盘点|排行|十款|新闻|爆料|资讯|预告片|宣传片|搬运|实况|第[一二三四五六七八九十\d]+[集期章话回]|流程攻略|剧情流程|游戏试玩|体验实况|通关|速通|全流程|结局|解说|杂谈|评测|对比|怎么选|史低|促销|喜加一|免费领取|AI重制|AI创作|概念片|假预告|Sans战|FNAF|玩具熊|基岩版|模组|皮肤MOD|学习版|直装|NSP\s*直装|单\s*APK|免费资源分享|资源分享|每日游戏分享|每日进度|骗局|全覆盖|2819款|松岛枫|野球拳|COSPLAY|恶搞喜剧|咒术回战|超自然|开发日志|移植到一代运行|Switch二代独占|横评|转载|预告|游典|整合包|整合分享|游戏整合|模拟整合|毕业资源|汉化游戏合集|游戏库分享|大合集|懒人包|一键包|苹果电脑游戏试玩|iPhone\/iPad游戏试玩|移动时会一顿一顿|放出.*全集|重回楼桑村)/i;

const AUTHOR_EXCLUDE = new Set(["知喵~", "1MHz掌机社"]);
const DUOPLAY_BILI_URL = "https://raw.githubusercontent.com/Senmo996/DuoPlay/main/data/bilibili.json";

const RISK_RE =
  /(血腥|腐尸|杀人|凶杀|自杀|虐杀|尸体|死神|死亡|杀死|杀戮|杀手|暗杀|屠杀|罪恶都市|GTA|侠盗猎车|黑帮|毒枭|毒品|赌博|麻将|色情|成人|18禁|调教|裸|脱衣|性|希特勒|纳粹|Nazi|日本|台湾|香港|政治|革命|战争|恐怖|惊悚|恶魔|地狱|僵尸|丧尸|鬼|诅咒|破解|盗版|网盘|免费分享|资源包|修改器|金手指|外挂|NSP直装|打包版|私信|进击的巨人|动物森友会|卧槽|牛逼|他妈|傻逼)/i;

function decodeHtml(s) {
  return (s || "")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .trim();
}

function loadExistingBvids() {
  const set = new Set();
  for (const dir of ["content/ports", "content/hans", "content/remakes"]) {
    const full = path.join(repoRoot, dir);
    if (!fs.existsSync(full)) continue;
    for (const f of fs.readdirSync(full)) {
      if (!f.endsWith(".json")) continue;
      const d = JSON.parse(fs.readFileSync(path.join(full, f), "utf8"));
      for (const v of d.videos || []) if (v.bvid) set.add(v.bvid);
    }
  }
  return set;
}

async function getCookie() {
  const r = await fetch("https://www.bilibili.com/", { headers: { "User-Agent": UA } });
  return (r.headers.getSetCookie?.() || []).map((c) => c.split(";")[0]).join("; ");
}

async function fetchPage(kw, page, state) {
  const url = `https://api.bilibili.com/x/web-interface/search/type?search_type=video&keyword=${encodeURIComponent(
    kw,
  )}&order=pubdate&page=${page}&page_size=20`;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { headers: state.headers });
      if (res.status === 412 || res.status === 429) {
        await new Promise((r) => setTimeout(r, 2500 * (attempt + 1)));
        state.headers = { ...state.headers, Cookie: await getCookie() };
        continue;
      }
      const json = await res.json();
      if (json.code === -412 || json.code === -352) {
        await new Promise((r) => setTimeout(r, 2500 * (attempt + 1)));
        state.headers = { ...state.headers, Cookie: await getCookie() };
        continue;
      }
      if (json.code !== 0) return null;
      return json.data?.result || [];
    } catch {
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
    }
  }
  return null;
}

function cleanTitle(raw) {
  const book = raw.match(/《([^》]{2,30})》/);
  let t = book
    ? book[1].trim()
    : raw
        .replace(/【[^】]*】/g, " ")
        .replace(/\[[^\]]*\]/g, " ")
        .replace(/『[^』]*』/g, " ")
        .replace(/#\S+/g, " ")
        .replace(/[｜|].*$/g, "")
        .replace(/(正式发布|震撼发布|免费发布|试玩发布|完全汉化版|汉化版发布|汉化发布|中文版来了|实机演示|实机试玩|优化版|效果演示).*$/g, "")
        .replace(/\s+/g, " ")
        .trim();
  t = t.replace(/^[，。！!？?\-—:：\s]+|[，。！!？?\-—:：\s]+$/g, "").trim();
  t = t.replace(/(完全|汉化|中文|移植)$/, (m) => (t.length > 5 ? "" : m)).trim();
  if (t.length > 32) t = t.slice(0, 32).trim();
  return t || raw.slice(0, 28).trim();
}

function detectSystems(title) {
  const t = title.toUpperCase();
  const sys = [];
  if (/SWITCH|\bNS\b/.test(t)) sys.push("Switch");
  if (/\b3DS\b/.test(t)) sys.push("3DS");
  if (/\bNDS\b/.test(t)) sys.push("NDS");
  if (/\bPSV\b|VITA/.test(t)) sys.push("PSV");
  if (/\bPSP\b/.test(t)) sys.push("PSP");
  if (/\bPS3\b/.test(t)) sys.push("PS3");
  if (/\bPS2\b/.test(t)) sys.push("PS2");
  if (/\bPS1\b|\bPSX\b/.test(t)) sys.push("PS1");
  if (/\bGBA\b/.test(t)) sys.push("GBA");
  if (/\bGBC\b/.test(t)) sys.push("GBC");
  if (/\bFC\b|\bNES\b|红白机/.test(t)) sys.push("FC");
  if (/\bSFC\b|\bSNES\b/.test(t)) sys.push("SFC");
  if (/\bSS\b|土星/.test(t)) sys.push("SS");
  if (/XBOX/.test(t)) sys.push("Xbox 360");
  if (/PORTMASTER|开源掌机|PORTS/.test(t)) sys.push("PortMaster");
  if (/安卓|ANDROID|手机/.test(t)) sys.push("Android");
  if (/\bPC\b|STEAM\s*DECK|WINDOWS/.test(t)) sys.push("PC");
  if (sys.length === 0) sys.push("PC");
  return [...new Set(sys)];
}

async function scanBucket(kws, bucket, existing, seen, state) {
  const found = [];
  for (const kw of kws) {
    state.kwCount++;
    if (state.kwCount % 8 === 0) {
      state.headers = { ...state.headers, Cookie: await getCookie() };
    }
    for (let page = 1; page <= MAX_PAGES; page++) {
      const list = await fetchPage(kw, page, state);
      if (!list || list.length === 0) break;
      let anyWithinWindow = false;
      for (const item of list) {
        const ts = Number(item.pubdate || 0);
        if (ts >= cutoffTs) anyWithinWindow = true;
        else continue;
        const bvid = item.bvid;
        if (!bvid || existing.has(bvid) || seen.has(bvid)) continue;
        const title = decodeHtml(item.title);
        const author = item.author || "";
        const pic = item.pic?.startsWith("//") ? `https:${item.pic}` : item.pic || "";
        if (!pic || title.length < 4 || AUTHOR_EXCLUDE.has(author.trim())) continue;
        if (NOISE_RE.test(title) || RISK_RE.test(title) || RISK_RE.test(author)) continue;
        if (bucket === "port" && !/(移植|重编译|反编译|PortMaster|Ports|裸眼3D)/i.test(title)) continue;
        if (bucket === "hans" && !/(汉化|中文|配音)/i.test(title)) continue;
        if (bucket === "remake" && !/(重制|重置|HD-?2D|开源3D|4K重制)/i.test(title)) continue;
        seen.add(bvid);
        found.push({
          bucket,
          bvid,
          title,
          author,
          play: Number(item.play || 0),
          pubdate: new Date(ts * 1000).toISOString().slice(0, 10),
          pic,
        });
      }
      // Early stop: since sorted by pubdate desc, if no item on this page is within 72h, stop paging
      if (!anyWithinWindow) break;
      await new Promise((r) => setTimeout(r, 140));
    }
    await new Promise((r) => setTimeout(r, 180));
  }
  return found;
}

async function scanWatchUps(existing, seen, state) {
  if (!fs.existsSync(watchUpsPath)) return [];
  const cfg = JSON.parse(fs.readFileSync(watchUpsPath, "utf8"));
  const found = [];
  for (const up of cfg.ups || []) {
    if (AUTHOR_EXCLUDE.has(up.name)) continue;
    const list = await fetchPage(up.name, 1, state);
    if (!list) continue;
    for (const item of list) {
      if ((item.author || "").trim() !== up.name) continue;
      const ts = Number(item.pubdate || 0);
      if (ts < cutoffTs) continue;
      const bvid = item.bvid;
      if (!bvid || existing.has(bvid) || seen.has(bvid)) continue;
      const title = decodeHtml(item.title);
      const pic = item.pic?.startsWith("//") ? `https:${item.pic}` : item.pic || "";
      if (!pic || NOISE_RE.test(title) || RISK_RE.test(title)) continue;
      let bucket = up.defaultBucket || "port";
      if (/HD-?2D|重制|重置/i.test(title) && !/移植/.test(title)) bucket = "remake";
      else if (/汉化|中文版|简中|繁中/i.test(title) && !/移植/.test(title)) bucket = "hans";
      seen.add(bvid);
      found.push({
        bucket,
        bvid,
        title,
        author: up.name,
        play: Number(item.play || 0),
        pubdate: new Date(ts * 1000).toISOString().slice(0, 10),
        pic,
        dualScreenHint: /双屏|下屏|3DS|NDS|RG\s*DS|RP\s*DUO|Thor|Duo/i.test(title),
      });
    }
    await new Promise((r) => setTimeout(r, 160));
  }
  return found;
}

async function scanDuoPlayLeads(existing, seen) {
  const found = [];
  let list = [];
  try {
    const res = await fetch(DUOPLAY_BILI_URL, { headers: { "User-Agent": UA } });
    if (!res.ok) return found;
    list = await res.json();
    if (!Array.isArray(list)) return found;
  } catch {
    console.log("⚠️ DuoPlay 线索源暂时不可达，已跳过（不影响 B 站主扫库）");
    return found;
  }

  for (const lead of list) {
    const bvid = lead?.bv;
    if (!bvid || existing.has(bvid) || seen.has(bvid)) continue;
    if (AUTHOR_EXCLUDE.has((lead.author || "").trim())) continue;
    if (lead.category === "使用教程") continue;
    try {
      const r = await fetch(`https://api.bilibili.com/x/web-interface/view?bvid=${bvid}`, {
        headers: { "User-Agent": UA, Referer: "https://www.bilibili.com/" },
      });
      const j = await r.json();
      const d = j?.data;
      if (!d || !d.bvid || !d.pic) continue;
      const author = (d.owner?.name || lead.author || "").trim();
      if (AUTHOR_EXCLUDE.has(author)) continue;
      const title = (d.title || lead.title || "").trim();
      if (!title || NOISE_RE.test(title) || RISK_RE.test(title) || RISK_RE.test(author)) continue;
      let bucket = "port";
      if (/重制|重置/i.test(title) && !/移植/.test(title)) bucket = "remake";
      else if (lead.category === "汉化适配" || (/汉化/i.test(title) && !/移植/.test(title))) bucket = "hans";
      seen.add(bvid);
      found.push({
        bucket,
        bvid: d.bvid,
        title,
        author,
        play: Number(d.stat?.view || 0),
        pubdate: d.pubdate ? new Date(d.pubdate * 1000).toISOString().slice(0, 10) : cutoffDate,
        pic: d.pic.replace(/^http:\/\//, "https://"),
        dualScreenHint: true,
      });
      await new Promise((res) => setTimeout(res, 120));
    } catch {
      // skip single failure
    }
  }
  return found;
}

console.log(`🔍 开始三路混合增量扫库（窗口: 最近 ${HOURS} 小时 / >= ${cutoffDate}，每词最多 ${MAX_PAGES} 页）...`);

const existing = loadExistingBvids();
const seen = new Set();
const state = {
  kwCount: 0,
  headers: {
    "User-Agent": UA,
    Referer: "https://search.bilibili.com/",
    Cookie: await getCookie(),
  },
};

const pHits = await scanBucket(PORT_KWS, "port", existing, seen, state);
const hHits = await scanBucket(HANS_KWS, "hans", existing, seen, state);
const rHits = await scanBucket(REMAKE_KWS, "remake", existing, seen, state);
const uHits = await scanWatchUps(existing, seen, state);
const dHits = await scanDuoPlayLeads(existing, seen);

const kwTotal = pHits.length + hHits.length + rHits.length;
const allNew = [...pHits, ...hHits, ...rHits, ...uHits, ...dHits];
const dateTag = new Date().toISOString().slice(2, 10).replace(/-/g, "");

const batch = fs.existsSync(newBatchPath)
  ? JSON.parse(fs.readFileSync(newBatchPath, "utf8"))
  : { ports: [], hans: [], remakes: [] };
batch.ports = batch.ports || [];
batch.hans = batch.hans || [];
batch.remakes = batch.remakes || [];

const added = { ports: [], hans: [], remakes: [] };

for (const item of allNew) {
  const systems = detectSystems(item.title);
  const title = cleanTitle(item.title);
  if (item.bucket === "port") {
    const slug = `swp-${dateTag}-${item.bvid.toLowerCase().slice(2)}`;
    const file = path.join(repoRoot, "content/ports", `${slug}.json`);
    if (fs.existsSync(file)) continue;
    const isAndroid = systems.includes("Android") && !systems.includes("Switch") && !systems.includes("PSV") && !systems.includes("3DS");
    const kind = systems.includes("PortMaster") ? "PortMaster 移植" : isAndroid ? "安卓原生移植" : "开源引擎移植";
    const entry = {
      slug,
      title,
      originalTitle: title,
      kind,
      status: /开发中|测试/.test(item.title) ? "需调优" : "实测可玩",
      fileNeed: "需自备正版文件",
      porter: item.author || "公开作者",
      summary: `B 站公开视频记录了《${title}》的掌机移植实测，图鉴仅整理作品信息与视频出处。`,
      requirements: [],
      knownIssues: [],
      deviceSlugs: [],
      systems,
      dualScreenRelevant: Boolean(item.dualScreenHint) || systems.includes("3DS") || systems.includes("NDS") || /双屏|RG\s*DS|RP\s*DUO|Thor/i.test(item.title),
      videos: [{ bvid: item.bvid, title: item.title, author: item.author, published: item.pubdate, url: `https://www.bilibili.com/video/${item.bvid}/`, why: "掌机移植实测与更新记录", coverUrl: item.pic }],
      sources: [{ label: "B站公开视频", detail: `${item.author} · ${item.pubdate}` }],
      updated: item.pubdate,
    };
    fs.writeFileSync(file, `${JSON.stringify(entry, null, 2)}\n`);
    if (!batch.ports.includes(slug)) batch.ports.push(slug);
    added.ports.push({ ...item, slug, cleanTitle: title });
  } else if (item.bucket === "hans") {
    const slug = `swh-${dateTag}-${item.bvid.toLowerCase().slice(2)}`;
    const file = path.join(repoRoot, "content/hans", `${slug}.json`);
    if (fs.existsSync(file)) continue;
    const entry = {
      slug,
      title,
      groupSlug: "public-release",
      kind: "游戏汉化",
      status: /测试/.test(item.title) ? "测试中" : /更新/.test(item.title) ? "更新维护" : "已发布",
      summary: `B 站公开视频记录了《${title}》的汉化发布或实机演示，图鉴仅整理作品信息与视频出处。`,
      requirements: [],
      notes: [],
      deviceSlugs: [],
      systems,
      dualScreenRelevant: Boolean(item.dualScreenHint) || systems.includes("3DS") || systems.includes("NDS") || /双屏|RG\s*DS|RP\s*DUO|Thor/i.test(item.title),
      videos: [{ bvid: item.bvid, title: item.title, author: item.author, published: item.pubdate, url: `https://www.bilibili.com/video/${item.bvid}/`, why: "汉化发布与实机演示", coverUrl: item.pic }],
      sources: [{ label: "B站公开视频", detail: `${item.author} · ${item.pubdate}` }],
      updated: item.pubdate,
    };
    fs.writeFileSync(file, `${JSON.stringify(entry, null, 2)}\n`);
    if (!batch.hans.includes(slug)) batch.hans.push(slug);
    added.hans.push({ ...item, slug, cleanTitle: title });
  } else {
    const slug = `rmk-${item.bvid.toLowerCase().replace(/[^a-z0-9]/g, "")}`;
    const file = path.join(repoRoot, "content/remakes", `${slug}.json`);
    if (fs.existsSync(file)) continue;
    const kind = /高清纹理|高清材质/.test(item.title)
      ? "高清纹理重制"
      : /开源/.test(item.title)
        ? "开源重制/复刻"
        : /HD-?2D|3D|4K/i.test(item.title)
          ? "HD-2D/高清3D重制"
          : "民间/同人重制";
    const entry = {
      slug,
      title,
      originalTitle: title,
      kind,
      status: /试玩|DEMO|测试/.test(item.title) ? "试玩版" : "已发布",
      creator: item.author || "民间开发者",
      summary: `B 站公开视频记录了《${title}》的${kind}实机或发布动态，图鉴仅整理作品信息与公开视频出处。`,
      requirements: [],
      notes: [],
      deviceSlugs: [],
      systems,
      dualScreenRelevant: Boolean(item.dualScreenHint) || systems.includes("3DS") || systems.includes("NDS") || /双屏|RG\s*DS|RP\s*DUO|Thor/i.test(item.title),
      videos: [{ bvid: item.bvid, title: item.title, author: item.author, published: item.pubdate, url: `https://www.bilibili.com/video/${item.bvid}/`, why: `${kind}实机演示与发布记录`, coverUrl: item.pic }],
      sources: [{ label: "B站公开视频", detail: `${item.author} · ${item.pubdate}` }],
      updated: item.pubdate,
    };
    fs.writeFileSync(file, `${JSON.stringify(entry, null, 2)}\n`);
    if (!batch.remakes.includes(slug)) batch.remakes.push(slug);
    added.remakes.push({ ...item, slug, cleanTitle: title });
  }
}

const totalAdded = added.ports.length + added.hans.length + added.remakes.length;
console.log(`\n📊 三路混合扫库完成：新增 ${totalAdded} 条（移植 ${added.ports.length} / 汉化 ${added.hans.length} / 重制 ${added.remakes.length}）`);
console.log(`   来源分布：B站关键词 ${kwTotal} 条 | 重点UP专项 ${uHits.length} 条 | DuoPlay双屏线索 ${dHits.length} 条`);

if (totalAdded > 0) {
  fs.writeFileSync(newBatchPath, `${JSON.stringify(batch, null, 2)}\n`);
  const topHot = [...added.ports, ...added.hans, ...added.remakes].sort((a, b) => b.play - a.play).slice(0, 5);
  console.log("\n🔥 今日高播新作候选（供首页精选参考）：");
  topHot.forEach((x, i) => {
    console.log(`  ${i + 1}. [${x.bucket}] ${x.play}播 | ${x.cleanTitle} | UP:${x.author} | ${x.bvid}`);
  });
}

if (totalAdded === 0 && !FORCE_PACK) {
  console.log("\n✅ 今日无新增条目，跳过打包与上传。");
  process.exit(0);
}

console.log("\n📦 开始执行 npm run toy:pack ...");
execSync("npm run toy:pack", { cwd: repoRoot, stdio: "inherit" });
fs.copyFileSync(zipPath, publishZipPath);
const zipSizeMb = (fs.statSync(zipPath).size / 1024 / 1024).toFixed(2);
console.log(`✅ 打包完成：${zipPath} (${zipSizeMb} MB)`);

if (DO_PUSH && totalAdded > 0) {
  execSync("git add content/ports content/hans content/remakes content/new-batch.json toy/publish/handheld-catalog-toy.zip", { cwd: repoRoot, stdio: "inherit" });
  execSync(`git commit -m "chore(daily): sync ${totalAdded} new entries (${added.ports.length}p/${added.hans.length}h/${added.remakes.length}r)"`, { cwd: repoRoot, stdio: "inherit" });
  execSync("git push origin main", { cwd: repoRoot, stdio: "inherit" });
}

if (!NO_UPLOAD) {
  const toyBin = fs.existsSync("/Users/zjz1012/.local/bin/toy") ? "/Users/zjz1012/.local/bin/toy" : "toy";
  console.log(`\n🚀 调用 Toy CLI 上传预览（不自动提交审核，Toy ID: ${TOY_ID}）...`);
  try {
    const out = execFileSync(toyBin, ["update", TOY_ID, zipPath, "--json"], { cwd: repoRoot, encoding: "utf8" });
    const parsed = JSON.parse(out);
    console.log("\n✅ Toy 预览已生成（尚未提交审核）：");
    console.log(JSON.stringify(parsed, null, 2));
  } catch (err) {
    console.error("\n⚠️ Toy CLI 上传预览失败（如提示登录态失效请执行 toy login）：");
    console.error(err.stderr || err.stdout || err.message);
    process.exitCode = 1;
  }
}

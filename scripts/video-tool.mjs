#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const portsDir = path.join(root, "content/ports");
const hansDir = path.join(root, "content/hans");

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
  Referer: "https://www.bilibili.com/",
};

function readAllEntries(dir, kind) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((file) => {
      const fullPath = path.join(dir, file);
      const data = JSON.parse(fs.readFileSync(fullPath, "utf8"));
      return { kind, file, fullPath, data };
    });
}

function loadCatalogIndex() {
  const all = [...readAllEntries(portsDir, "port"), ...readAllEntries(hansDir, "hans")];
  const byBvid = new Map();
  const bySlug = new Map();
  for (const item of all) {
    bySlug.set(`${item.kind}:${item.data.slug}`, item);
    for (const v of item.data.videos ?? []) {
      if (!v.bvid) continue;
      if (!byBvid.has(v.bvid)) byBvid.set(v.bvid, []);
      byBvid.get(v.bvid).push(item);
    }
  }
  return { all, byBvid, bySlug };
}

function extractBvid(input) {
  if (!input) return null;
  const m = String(input).match(/BV[0-9A-Za-z]{10}/);
  return m ? m[0] : null;
}

function formatDate(unixSec) {
  const d = new Date(unixSec * 1000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function slugify(text, fallbackBvid) {
  const ascii = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (ascii.length >= 3) return ascii.slice(0, 48);
  return `bv-${fallbackBvid.slice(2, 10).toLowerCase()}`;
}

function detectPlatform(title) {
  const rules = [
    ["3DS", /\b3ds\b/i],
    ["NDS", /\bnds\b/i],
    ["GBA", /\bgba\b/i],
    ["GBC", /\bgbc\b/i],
    ["GB", /\bgb\b/i],
    ["PSP", /\bpsp\b/i],
    ["PS2", /\bps2\b/i],
    ["PSV", /\bpsv\b/i],
    ["PS1", /\bps1\b|\bpsx\b/i],
    ["Switch", /\bswitch\b|\bns\b/i],
    ["SFC", /\bsfc\b|\bsnes\b/i],
    ["FC", /\bfc\b|\bnes\b/i],
    ["MD", /\bmd\b|世嘉/i],
    ["DC", /\bdc\b|dreamcast/i],
    ["街机", /街机|arcade|mame|fba/i],
  ];
  for (const [name, re] of rules) {
    if (re.test(title)) return name;
  }
  return "GBA";
}

function guessTitleFromVideo(videoTitle) {
  const bracket = videoTitle.match(/《([^》]{1,40})》/);
  if (bracket) return bracket[1].trim();
  return videoTitle
    .replace(/【[^】]*】/g, "")
    .replace(/\[[^\]]*\]/g, "")
    .replace(/#\S+/g, "")
    .trim()
    .slice(0, 36);
}

const newBatchPath = path.join(root, "content/new-batch.json");

function recordNewBatch(kind, slug) {
  const batch = fs.existsSync(newBatchPath)
    ? JSON.parse(fs.readFileSync(newBatchPath, "utf8"))
    : { ports: [], hans: [] };
  const key = kind === "port" ? "ports" : "hans";
  const set = new Set(batch[key] ?? []);
  set.add(slug);
  batch[key] = [...set];
  fs.writeFileSync(newBatchPath, `${JSON.stringify(batch, null, 2)}\n`);
}

function cmdPromote() {
  const batch = fs.existsSync(newBatchPath)
    ? JSON.parse(fs.readFileSync(newBatchPath, "utf8"))
    : { ports: [], hans: [] };
  const pCount = (batch.ports ?? []).length;
  const hCount = (batch.hans ?? []).length;
  fs.writeFileSync(newBatchPath, `${JSON.stringify({ ports: [], hans: [] }, null, 2)}\n`);
  console.log(`✅ 已将本批新增（${pCount} 条移植 + ${hCount} 条汉化）合并回总表，content/new-batch.json 已清空，可开始下一轮新增。`);
}

async function getBilibiliCookie() {
  try {
    const home = await fetch("https://www.bilibili.com/", { headers: HEADERS });
    const setCookies = home.headers.getSetCookie?.() ?? [];
    return setCookies.map((c) => c.split(";")[0]).join("; ");
  } catch {
    return "";
  }
}

async function fetchBilibiliVideo(bvid) {
  const cookie = await getBilibiliCookie();
  const url = `https://api.bilibili.com/x/web-interface/view?bvid=${encodeURIComponent(bvid)}`;
  const resp = await fetch(url, { headers: cookie ? { ...HEADERS, Cookie: cookie } : HEADERS });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const json = await resp.json();
  if (json.code !== 0 || !json.data) {
    throw new Error(json.message || `B站接口返回错误 code=${json.code}`);
  }
  const d = json.data;
  const coverUrl = typeof d.pic === "string" ? d.pic.replace(/^http:\/\//, "https://") : "";
  return {
    bvid: d.bvid || bvid,
    title: d.title,
    author: d.owner?.name || "公开作者",
    published: formatDate(d.pubdate || Math.floor(Date.now() / 1000)),
    url: `https://www.bilibili.com/video/${d.bvid || bvid}/`,
    coverUrl,
  };
}

function parseFlags(args) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < args.length; i += 1) {
    const cur = args[i];
    if (cur.startsWith("--")) {
      const key = cur.slice(2);
      const next = args[i + 1];
      if (next && !next.startsWith("--")) {
        flags[key] = next;
        i += 1;
      } else {
        flags[key] = true;
      }
    } else {
      positional.push(cur);
    }
  }
  return { positional, flags };
}

async function cmdCheck(args) {
  const query = args.join(" ").trim();
  if (!query) {
    console.error("用法: npm run video:check -- <BV号、视频链接或游戏关键词>");
    process.exit(1);
  }
  const { all, byBvid } = loadCatalogIndex();
  const bvid = extractBvid(query);

  if (bvid) {
    const hits = byBvid.get(bvid) ?? [];
    if (hits.length === 0) {
      console.log(`✅ 未收录：${bvid} 尚未出现在图鉴中，可以用 npm run video:add -- ${bvid} 入库。`);
      return;
    }
    console.log(`⚠️ 已收录：${bvid} 已存在于以下 ${hits.length} 条记录中：`);
    for (const h of hits) {
      console.log(`  - [${h.kind}] ${h.data.title} (${h.data.slug}) -> content/${h.kind === "port" ? "ports" : "hans"}/${h.file}`);
    }
    return;
  }

  const lower = query.toLowerCase();
  const matched = all.filter((item) => {
    const hay = [
      item.data.slug,
      item.data.title,
      item.data.originalTitle,
      ...(item.data.videos ?? []).map((v) => `${v.bvid} ${v.title} ${v.author}`),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return hay.includes(lower);
  });

  if (matched.length === 0) {
    console.log(`未找到包含「${query}」的图鉴条目。`);
    return;
  }
  console.log(`找到 ${matched.length} 条包含「${query}」的记录（最多显示前 20 条）：`);
  for (const h of matched.slice(0, 20)) {
    const vCount = (h.data.videos ?? []).length;
    console.log(
      `  - [${h.kind}] ${h.data.title} | slug=${h.data.slug} | videos=${vCount} | content/${h.kind === "port" ? "ports" : "hans"}/${h.file}`,
    );
  }
}

async function cmdAdd(args) {
  const { positional, flags } = parseFlags(args);
  const bvid = extractBvid(positional[0]);
  if (!bvid) {
    console.error("用法: npm run video:add -- <BV号或链接> [--type port|hans] [--bind <已有slug>] [--title \"作品名\"] [--slug my-slug]");
    process.exit(1);
  }

  const { byBvid, bySlug } = loadCatalogIndex();
  const existing = byBvid.get(bvid);
  if (existing && existing.length > 0 && !flags.force) {
    console.log(`⚠️ ${bvid} 已收录在：`);
    for (const h of existing) {
      console.log(`  - [${h.kind}] ${h.data.title} -> content/${h.kind === "port" ? "ports" : "hans"}/${h.file}`);
    }
    console.log("如需强制挂载到其他条目，请追加 --force");
    return;
  }

  console.log(`正在从 B 站获取 ${bvid} 公开信息...`);
  const video = await fetchBilibiliVideo(bvid);
  console.log(`  标题：${video.title}`);
  console.log(`  作者：${video.author} · 发布：${video.published}`);

  if (flags.bind) {
    const slug = String(flags.bind);
    const target = bySlug.get(`port:${slug}`) || bySlug.get(`hans:${slug}`);
    if (!target) {
      console.error(`❌ 未找到 slug 为 "${slug}" 的已有条目。`);
      process.exit(1);
    }
    const videos = target.data.videos ?? [];
    if (videos.some((v) => v.bvid === video.bvid)) {
      console.log(`⚠️ 该条目已包含 ${video.bvid}，无需重复添加。`);
      return;
    }
    videos.unshift({
      ...video,
      why: `公开视频记录了《${target.data.title}》的实测或发布情况。`,
    });
    target.data.videos = videos;
    target.data.updated = video.published;
    fs.writeFileSync(target.fullPath, `${JSON.stringify(target.data, null, 2)}\n`);
    console.log(`✅ 已将 ${video.bvid} 追加到 ${path.relative(root, target.fullPath)}`);
    console.log("提示：执行 npm run toy:pack 即可重新打包生效。");
    return;
  }

  const isHans =
    flags.type === "hans" ||
    (flags.type !== "port" && /汉化|中文版|翻译/.test(video.title) && !/portmaster|原生移植|静态重编译/i.test(video.title));
  const title = typeof flags.title === "string" && flags.title.trim() ? flags.title.trim() : guessTitleFromVideo(video.title);
  const slug = typeof flags.slug === "string" && flags.slug.trim() ? flags.slug.trim() : slugify(title, video.bvid);

  if (isHans) {
    const platform = detectPlatform(video.title);
    const dual = platform === "3DS" || platform === "NDS" || /双屏|rg ds|thor/i.test(video.title);
    const outPath = path.join(hansDir, `${slug}.json`);
    if (fs.existsSync(outPath)) {
      console.error(`❌ 文件已存在：${path.relative(root, outPath)}，可用 --slug 指定新名称或 --bind ${slug} 追加视频。`);
      process.exit(1);
    }
    const entry = {
      slug,
      title,
      groupSlug: "public-release",
      kind: "游戏汉化",
      status: "已发布",
      summary: `B 站公开视频记录了 ${platform} 作品《${title}》的汉化发布或演示。视频作者为 ${video.author}。图鉴只整理汉化情况和视频出处。`,
      requirements: [`面向 ${platform}。`, "需要玩家自备原版游戏数据。", "本图鉴只整理公开视频和作品信息。"],
      notes: ["开源掌机能否直接运行，还要看系统和模拟器。"],
      deviceSlugs: dual ? ["rg-ds", "ayn-thor", "ayaneo-pocket-ds", "nintendo-3ds"] : ["rg35xx-h", "retroid-pocket-5"],
      systems: [platform],
      dualScreenRelevant: dual,
      videos: [
        {
          ...video,
          why: `公开标题可核对 ${platform}《${title}》的汉化发布或演示。`,
        },
      ],
      sources: [{ label: "B站公开视频", detail: "标题、作者和日期可核对作品名与汉化发布情况。" }],
      updated: video.published,
    };
    fs.writeFileSync(outPath, `${JSON.stringify(entry, null, 2)}\n`);
    recordNewBatch("hans", slug);
    console.log(`✅ 已生成汉化条目并加入独立新增批次：${path.relative(root, outPath)}`);
  } else {
    const isAndroid = /安卓|android|手机移植/i.test(video.title);
    const isPortMaster = /portmaster/i.test(video.title);
    const kind = isPortMaster ? "PortMaster 移植" : isAndroid ? "安卓原生移植" : "开源引擎移植";
    const dual = /双屏|3ds|nds|rg ds|thor/i.test(video.title);
    const outPath = path.join(portsDir, `${slug}.json`);
    if (fs.existsSync(outPath)) {
      console.error(`❌ 文件已存在：${path.relative(root, outPath)}，可用 --slug 指定新名称或 --bind ${slug} 追加视频。`);
      process.exit(1);
    }
    const entry = {
      slug,
      title,
      originalTitle: title,
      kind,
      status: "实测可玩",
      fileNeed: "需自备正版文件",
      porter: video.author,
      summary: `B 站公开视频记录了《${title}》在掌机上的移植或实测。图鉴只整理移植情况和视频出处。`,
      requirements: ["先确认目标掌机系统和性能是否匹配这条移植路径。", "商业游戏需自备正版文件，本图鉴只整理公开视频和作品信息。"],
      knownIssues: ["公开视频只能说明当时那台机器和那个版本的表现。", "系统更新后建议复测。"],
      deviceSlugs: isAndroid ? ["retroid-pocket-5", "ayn-odin-2", "ayaneo-pocket-s"] : ["rg35xx-h", "r36s", "rg34xx-sp"],
      systems: [isAndroid ? "Android 掌机系统" : "Linux 开源掌机系统"],
      dualScreenRelevant: dual,
      videos: [
        {
          ...video,
          why: `公开标题记录了《${title}》的掌机移植或实测。`,
        },
      ],
      sources: [{ label: "B站公开视频", detail: "标题、作者和日期可核对作品名与移植演示。" }],
      updated: video.published,
    };
    fs.writeFileSync(outPath, `${JSON.stringify(entry, null, 2)}\n`);
    recordNewBatch("port", slug);
    console.log(`✅ 已生成移植条目并加入独立新增批次：${path.relative(root, outPath)}`);
  }
  console.log("提示：执行 npm run toy:pack 即可重新打包生效。");
}

async function cmdSearch(args) {
  const { positional, flags } = parseFlags(args);
  const keyword = positional.join(" ").trim();
  if (!keyword) {
    console.error("用法: npm run video:search -- \"掌机移植\" [--pages 1]");
    process.exit(1);
  }
  const pages = Math.min(Math.max(Number(flags.pages) || 1, 1), 3);
  const { byBvid } = loadCatalogIndex();

  // First acquire a fresh buvid3 cookie from bilibili.com so the public search API responds cleanly.
  let cookie = "";
  try {
    const home = await fetch("https://www.bilibili.com/", { headers: HEADERS });
    const setCookies = home.headers.getSetCookie?.() ?? [];
    cookie = setCookies.map((c) => c.split(";")[0]).join("; ");
  } catch {
    // Proceed without cookie.
  }

  const fresh = [];
  let totalSeen = 0;

  for (let page = 1; page <= pages; page += 1) {
    const url = `https://api.bilibili.com/x/web-interface/search/type?search_type=video&order=pubdate&keyword=${encodeURIComponent(keyword)}&page=${page}`;
    const resp = await fetch(url, {
      headers: cookie ? { ...HEADERS, Cookie: cookie } : HEADERS,
    });
    if (!resp.ok) {
      console.error(`搜索请求失败 HTTP ${resp.status}`);
      process.exit(1);
    }
    const json = await resp.json();
    if (json.code !== 0) {
      console.error(`B 站搜索接口返回 code=${json.code} (${json.message || "可能触发风控，建议直接使用 video:add -- BV号"})`);
      process.exit(1);
    }
    const results = json.data?.result ?? [];
    for (const r of results) {
      totalSeen += 1;
      const bvid = r.bvid;
      if (!bvid || byBvid.has(bvid)) continue;
      const cleanTitle = String(r.title || "").replace(/<[^>]+>/g, "");
      fresh.push({
        bvid,
        title: cleanTitle,
        author: r.author || "",
        published: r.pubdate ? formatDate(r.pubdate) : "",
      });
    }
  }

  console.log(`关键词「${keyword}」共检索 ${totalSeen} 条，其中图鉴尚未收录的新视频 ${fresh.length} 条：\n`);
  for (const item of fresh.slice(0, 20)) {
    console.log(`  [${item.published}] ${item.bvid} | ${item.author}`);
    console.log(`    ${item.title}`);
    console.log(`    入库命令: npm run video:add -- ${item.bvid}\n`);
  }
}

const [cmd, ...rest] = process.argv.slice(2);
if (cmd === "check") {
  await cmdCheck(rest);
} else if (cmd === "add") {
  await cmdAdd(rest);
} else if (cmd === "search") {
  await cmdSearch(rest);
} else if (cmd === "promote") {
  cmdPromote();
} else {
  console.log(`掌机巷本地视频查询与更新工具

命令：
  npm run video:check -- <BV号或关键词>     查重或定位已有条目 JSON
  npm run video:add -- <BV号> [选项]        拉取 B 站信息并一键新建条目或 --bind <slug> 挂载实测视频
  npm run video:search -- "<关键词>"        按最新发布巡检 B 站，仅列出图鉴尚未收录的新视频`);
}

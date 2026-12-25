import fs from "node:fs";
import path from "node:path";

const repoRoot = path.resolve(import.meta.dirname, "..");
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

export const PORT_KEYWORDS = [
  // PortMaster & 开源 Linux 掌机
  "PortMaster 移植",
  "开源掌机 移植",
  "开源掌机 原生移植",
  "开源引擎 掌机",
  "静态重编译 移植",
  "反编译 掌机移植",
  // 原厂掌机移植（Switch / 3DS / NDS / PSV）
  "Switch 民间移植",
  "Switch 原生移植",
  "for Switch 移植",
  "3DS 移植",
  "3DS 民间移植",
  "for 3DS 移植",
  "NDS 移植",
  "PSV 民间移植",
  "PSV 原生移植",
  "for Vita 移植",
  // 安卓 / PC 掌机原生移植
  "安卓掌机 原生移植",
  "开源引擎 安卓移植",
];

export const HANS_KEYWORDS = [
  // 通用发布/同义词
  "汉化补丁 发布",
  "完全汉化 发布",
  "中文化 发布",
  "简中补丁 发布",
  "精翻 汉化发布",
  // 原厂掌机 & 复古主机细分
  "Switch 汉化发布",
  "NS 汉化补丁",
  "NS 中文化",
  "3DS 汉化发布",
  "3DS 汉化版",
  "NDS 汉化发布",
  "NDS 汉化版",
  "GBA 汉化发布",
  "GBA 汉化版",
  "GBC 汉化",
  "GB 汉化版",
  "PSP 汉化发布",
  "PSP 汉化版",
  "PSV 汉化发布",
  "PSV 汉化版",
  "PS2 汉化发布",
  "PS1 汉化发布",
  "SFC 汉化发布",
  "FC 汉化发布",
  "SS 土星 汉化",
  "DC 汉化发布",
  "MD 汉化发布",
  "WS 汉化",
];

const NOISE_RE =
  /(仍未汉化|未汉化|搞笑日常|交流日常|沙雕|最终BOSS|年度报告|年度礼物|灯管|直播回放|开箱|教程|设置指南|转译器|模拟器发布|格式转换|求资源|求助|手机直装|直装版本|统计表|排行|盘点|十款|推荐合集|新闻|爆料|资讯|预告片|宣传片|搬运|实况第\d+|流程攻略|通关|速通|全流程|结局|解说|杂谈|评测|对比|同屏对比|怎么玩|怎么选|模拟器.*汉化版|STORM SWITCH|柠檬\d|铁柠檬|Kumquat|Lichii)/i;

const RISK_RE =
  /(血腥|腐尸|杀人|凶杀|自杀|虐杀|尸体|死神|死亡|杀死|尸|杀戮|杀手|暗杀|屠杀|杀机|GTA|侠盗猎车|侠盗猎魔|黑帮|黑道|毒枭|毒品|赌博|麻将|色情|成人|18禁|调教|写真|美少女|小学女生|抢夺女人|裸|脱衣|性|阴谋|希特勒|纳粹|Nazi|日本|台湾|香港|政治|革命|战争|恐怖|惊悚|恶魔|地狱|僵尸|丧尸|鬼|诅咒|破解|盗版|网盘|免费分享|资源包|资源免费|修改器|金手指|外挂|NSP直装|打包版|私信|进击的巨人|动物森友会|扣押|香草|财富|使命召唤5|枪下游魂|英雄不死|臭作|牛逼|卧槽|他妈|我干)/i;

const PORT_MUST_RE = /(移植|重编译|反编译|portmaster|port\b|for vita|for 3ds|for switch|原生运行|开源引擎|autorun)/i;
const HANS_MUST_RE = /(汉化|中文化|中文版|简中|繁中|中文补丁|精翻|配音mod|国语配音)/i;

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

function detectPlatform(title) {
  const t = title.toUpperCase();
  if (/PORTMASTER|开源掌机|RG35XX|R36S|TRIMUI|MIYOO|H700/.test(t)) return "PortMaster/Linux";
  if (/SWITCH|\bNS\b|\bNS2\b/.test(t)) return "Switch";
  if (/\b3DS\b/.test(t)) return "3DS";
  if (/\bNDS\b|\bNDSI\b|DSIWARE/.test(t)) return "NDS";
  if (/\bPSV\b|VITA/.test(t)) return "PSV";
  if (/\bPSP\b/.test(t)) return "PSP";
  if (/\bGBA\b/.test(t)) return "GBA";
  if (/\bGBC\b/.test(t)) return "GBC";
  if (/\bGB\b/.test(t)) return "GB";
  if (/\bPS2\b/.test(t)) return "PS2";
  if (/\bPS1\b|\bPSX\b|年PS汉化|PS游戏/.test(t)) return "PS1";
  if (/\bSFC\b|\bSNES\b/.test(t)) return "SFC";
  if (/\bFC\b|\bNES\b/.test(t)) return "FC";
  if (/\bSS\b|土星/.test(t)) return "SS";
  if (/\bDC\b/.test(t)) return "DC";
  if (/\bMD\b/.test(t)) return "MD";
  if (/\bWSC?\b/.test(t)) return "WS";
  if (/安卓|ANDROID|手机/.test(t)) return "Android";
  if (/STEAM DECK|ROG ALLY|\bPC\b/.test(t)) return "PC/掌机";
  return "其他";
}

function loadExistingBvids() {
  const set = new Set();
  for (const dir of ["content/ports", "content/hans"]) {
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

async function searchKeyword(kw, pages, order, pageSize, state) {
  const out = [];
  for (let page = 1; page <= pages; page++) {
    const url = `https://api.bilibili.com/x/web-interface/search/type?search_type=video&keyword=${encodeURIComponent(
      kw,
    )}&order=${order}&page=${page}&page_size=${pageSize}`;
    let json = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await fetch(url, { headers: state.headers });
        if (res.status === 412 || res.status === 429) {
          await new Promise((r) => setTimeout(r, 3000 * (attempt + 1)));
          const cookie = await getCookie();
          state.headers = { ...state.headers, Cookie: cookie };
          continue;
        }
        const data = await res.json();
        if (data.code === -412 || data.code === -352) {
          await new Promise((r) => setTimeout(r, 3000 * (attempt + 1)));
          const cookie = await getCookie();
          state.headers = { ...state.headers, Cookie: cookie };
          continue;
        }
        json = data;
        break;
      } catch {
        await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
      }
    }
    if (!json || json.code !== 0) break;
    const list = json.data?.result || [];
    const numPages = Number(json.data?.numPages || pages);
    if (list.length === 0) break;
    for (const x of list) {
      out.push({
        bvid: x.bvid,
        title: decodeHtml(x.title),
        author: x.author || "",
        mid: Number(x.mid || 0),
        pubdate: new Date((x.pubdate || 0) * 1000).toISOString().slice(0, 10),
        coverUrl: (x.pic || "").startsWith("//")
          ? `https:${x.pic}`
          : (x.pic || "").replace(/^http:\/\//, "https://"),
        play: x.play || 0,
        matchedKeyword: kw,
      });
    }
    if (page >= numPages || list.length < pageSize) break;
    await new Promise((r) => setTimeout(r, 240));
  }
  return out;
}

function parseArgs() {
  const args = process.argv.slice(2);
  let pages = 2;
  let pageSize = 40;
  let order = "pubdate";
  let only = "all";
  let out = "/tmp/bilibili-sweep-report.json";
  for (const a of args) {
    if (a.startsWith("--pages=")) pages = Math.max(1, Number(a.slice(8)) || 2);
    else if (a.startsWith("--page-size=")) pageSize = Math.min(50, Math.max(10, Number(a.slice(12)) || 40));
    else if (a.startsWith("--order=")) order = a.slice(8);
    else if (a.startsWith("--only=")) only = a.slice(7);
    else if (a.startsWith("--out=")) out = a.slice(6);
  }
  return { pages, pageSize, order, only, out };
}

async function main() {
  const { pages, pageSize, order, only, out } = parseArgs();
  const existing = loadExistingBvids();
  const cookie = await getCookie();
  const state = { headers: { "User-Agent": UA, Referer: "https://www.bilibili.com/", Cookie: cookie } };

  const orders = order === "both" ? ["click", "pubdate"] : [order];
  const tasks = [];
  if (only === "all" || only === "ports") {
    for (const kw of PORT_KEYWORDS) tasks.push({ kind: "port", kw });
  }
  if (only === "all" || only === "hans") {
    for (const kw of HANS_KEYWORDS) tasks.push({ kind: "hans", kw });
  }

  const seen = new Map();
  let rawCount = 0;
  let alreadyInCatalog = 0;

  let done = 0;
  for (const t of tasks) {
    for (const ord of orders) {
      const items = await searchKeyword(t.kw, pages, ord, pageSize, state);
      rawCount += items.length;
      for (const item of items) {
        if (!item.bvid) continue;
        if (existing.has(item.bvid)) {
          alreadyInCatalog++;
          continue;
        }
        if (!seen.has(item.bvid)) {
          seen.set(item.bvid, { ...item, kind: t.kind, platform: detectPlatform(item.title) });
        }
      }
    }
    done++;
    if (done % 8 === 0) {
      // Proactive cookie refresh to avoid 412 throttling on long sweeps
      await new Promise((r) => setTimeout(r, 1200));
      const fresh = await getCookie();
      if (fresh) state.headers = { ...state.headers, Cookie: fresh };
    }
    if (done % 10 === 0 || done === tasks.length) {
      console.log(`进度: ${done}/${tasks.length} 词 | 原始命中 ${rawCount} | 去重新候选 ${seen.size}`);
    }
  }

  const allNew = [...seen.values()].sort((a, b) => b.pubdate.localeCompare(a.pubdate));
  const cleanPorts = [];
  const cleanHans = [];
  const risky = [];
  const noise = [];

  for (const item of allNew) {
    if (NOISE_RE.test(item.title)) {
      noise.push(item);
      continue;
    }
    const mustOk = item.kind === "port" ? PORT_MUST_RE.test(item.title) : HANS_MUST_RE.test(item.title);
    if (!mustOk) {
      noise.push(item);
      continue;
    }
    const riskHit = `${item.title} ${item.author}`.match(RISK_RE);
    if (riskHit) {
      risky.push({ ...item, riskHit: riskHit[1] });
      continue;
    }
    if (item.kind === "port") cleanPorts.push(item);
    else cleanHans.push(item);
  }

  const report = {
    generatedAt: new Date().toISOString(),
    pagesPerKeyword: pages,
    keywordCount: tasks.length,
    rawHits: rawCount,
    alreadyInCatalogHits: alreadyInCatalog,
    uniqueNewCandidates: allNew.length,
    counts: {
      cleanPorts: cleanPorts.length,
      cleanHans: cleanHans.length,
      risky: risky.length,
      noise: noise.length,
    },
    cleanPorts,
    cleanHans,
    risky,
  };
  fs.writeFileSync(out, JSON.stringify(report, null, 2));

  console.log(`=== 扩大巡检完成（${tasks.length} 个关键词 × ${pages} 页）===`);
  console.log(`原始命中: ${rawCount} | 库内已有(跳过): ${alreadyInCatalog} | 去重新候选: ${allNew.length}`);
  console.log(
    `初筛干净移植: ${cleanPorts.length} 条 | 初筛干净汉化: ${cleanHans.length} 条 | 审核排雷拦截: ${risky.length} 条 | 噪声过滤: ${noise.length} 条`,
  );

  const countByPlat = (arr) => {
    const m = new Map();
    for (const x of arr) m.set(x.platform, (m.get(x.platform) || 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  };

  console.log("\n--- 干净移植按平台分布 ---");
  for (const [p, n] of countByPlat(cleanPorts)) console.log(`  ${String(n).padStart(4)} 条 | ${p}`);

  console.log("\n--- 干净汉化按平台分布 ---");
  for (const [p, n] of countByPlat(cleanHans)) console.log(`  ${String(n).padStart(4)} 条 | ${p}`);

  console.log("\n--- 最新 20 条干净移植预览 ---");
  for (const x of cleanPorts.slice(0, 20)) console.log(`  [${x.pubdate}] [${x.platform}] ${x.bvid} | ${x.author} | ${x.title}`);

  console.log("\n--- 最新 20 条干净汉化预览 ---");
  for (const x of cleanHans.slice(0, 20)) console.log(`  [${x.pubdate}] [${x.platform}] ${x.bvid} | ${x.author} | ${x.title}`);

  console.log(`\n完整报告已保存: ${out}`);
}

main();

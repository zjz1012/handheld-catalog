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

const pmGenreMapPath = path.join(root, "content/pm-genre-map.json");
const pmGenreMap = fs.existsSync(pmGenreMapPath)
  ? JSON.parse(fs.readFileSync(pmGenreMapPath, "utf8"))
  : {};

const genreRules = [
  [
    "RPG 角色扮演",
    /(rpg|arpg|jrpg|角色扮演|宝可梦|口袋妖怪|pokemon|最终幻想|final fantasy|\bff\d|勇者斗恶龙|dragon quest|\bdq\d|仙剑|轩辕剑|幻想三国志|武林群侠|金庸|新绝代双骄|刀剑封魔录|天河传说|重装机兵|女神异闻录|persona|真女神转生|真·女神转生|伊苏|ys\b|轨迹|英雄传说|传说|tales of|黄金太阳|格兰蒂亚|光明|露娜|世界树|怪物猎人|monster hunter|上古卷轴|辐射|fallout|无主之地|巫师|博德之门|暗黑|diablo|异度|王国之心|数码宝贝|圣剑传说|永恒传说|深渊传说|时空之轮|地球冒险|mother|炼金工房|炼金术师|法老控|宝可梦|星之海洋|神界|歧路旅人|八方旅人|梦幻之星|鲁多拉|龙战士|塞尔达|zelda)/i,
  ],
  [
    "策略战棋",
    /(srpg|slg|rts|战棋|策略|模拟战略|即时战略|火焰纹章|火焰之纹章|fire emblem|超级机器人大战|机战|皇家骑士团|天地劫|三国志|曹操传|三国群英传|魔兽争霸|红警|红色警戒|星际争霸|沙丘|英雄无敌|文明|高级战争|梦幻模拟战|风花雪月|交叉领域|魔界战记|游戏王|卡牌|卡片召唤师|尖塔奇兵|slay the spire|塔防|植物大战僵尸|超越光速|ftl|将棋|象棋|围棋|棋盘|军师|太阁立志传|信长之野望|大航海|提亚拉之泪|召唤之夜|传颂之物|圣女战旗|战国)/i,
  ],
  [
    "动作平台",
    /(动作|平台|横版|银河城|metroidvania|肉鸽|roguelike|马里奥|马力欧|mario|洛克人|megaman|星之卡比|kirby|索尼克|sonic|咚奇刚|大金刚|空洞骑士|hollow knight|蔚蓝|celeste|死亡细胞|渎神|艾希|茶杯头|战神|god of war|忍龙|忍者龙剑传|忍者|恶魔城|castlevania|密特罗德|银河战士|鬼泣|猎天使魔女|怪物猎人|蝙蝠侠|美国队长|蜘蛛侠|如龙|刺客信条|合金装备|波斯王子|古墓丽影|镜之边缘|狡狐大冒险|瑞奇与叮当|古惑狼|风之克罗诺亚|瓦里奥|路易吉|皮克敏|黑神话|悟空|只狼|黑魂|艾尔登|仁王|雨血|怒之铁拳|双截龙|恐龙快打|三国战纪|吞食天地|清版|格斗动作|冒险岛|出击飞龙|热血|魔界村|炸弹人|铲子骑士|武士零|光明旅者|信使|血污)/i,
  ],
  [
    "文字冒险",
    /(avg|galgame|gal\b|乙女|文字|视觉小说|推理解谜|推理|侦探|逆转裁判|大逆转|弹丸论破|极限脱出|命运石之门|寒蝉|海猫|白色相簿|秋之回忆|心跳回忆|爱相随|名侦探柯南|神探伽利略|流行之神|镰鼬之夜|弟切草|街\b|428|樱花大战|人狼村|千里的棋谱|谜|剧情|恋爱|美男|甜小丑|神凪|空蝉|五彩斑斓|remember11|ever17|never7|key社|air\b|clannad|kanon|夜行侦探|赤川次郎|不可思议的游戏|向日葵|小说)/i,
  ],
  [
    "射击弹幕",
    /(fps|tps|stg|射击|弹幕|飞行射击|打飞机|魂斗罗|合金弹头|东方|touhou|花映塚|星莲船|红魔乡|妖妖梦|永夜抄|雷电|斑鸠|沙罗曼蛇|宇宙巡航机|彩京|怒首领蜂|空牙|狼牙|星际火狐|皇牌空战|铁甲飞龙|毁灭战士|doom|雷神之锤|quake|半条命|half-life|反恐精英|cs\b|使命召唤|生化危机|恐龙危机|细胞分裂|007|光环|halo|死亡扳机|霰弹枪|核烈焰|火枪英雄|重装火力|重装机枪|武装雄狮|高达战斗|机甲武装|太空射击|挺进地牢|以撒)/i,
  ],
  [
    "格斗竞技",
    /(ftg|格斗|拳皇|kof|街霸|街头霸王|street fighter|少年街霸|铁拳|tekken|大乱斗|smash|侍魂|饿狼|月华剑士|罪恶装备|苍翼默示录|死或生|灵魂能力|刀魂|真人快打|龙珠|火影|海贼王|死神|圣斗士|jojo|幽游白书|乱斗|顶上决战|snk|capcom|对战|格斗家|北斗|变形金刚)/i,
  ],
  [
    "竞速体育",
    /(赛车|竞速|飙车|漂移|跑车|摩托|极品飞车|gt赛车|跑车浪漫之旅|马里奥赛车|马车|头文字d|山脊赛车|真实赛车|地平线|f-zero|四驱|迷你四驱|体育|足球|篮球|网球|棒球|高尔夫|拳击|实况足球|fifa|闪电十一人|足球小将|口袋足球|欢乐足球|nba|灌篮|网球王子|第一神拳|极限国度|极限摩托|滑板|滑雪)/i,
  ],
  [
    "模拟休闲",
    /(模拟|经营|养成|休闲|益智|解谜|音游|节奏|音乐|消除|方块|牧场物语|星露谷|符文工房|矿石镇|动物森友会|我的世界|minecraft|泰拉瑞亚|terraria|大富翁|桃太郎电铁|虚拟人生|便利店|开罗|我的暑假|节奏天国|应援团|初音|太鼓|偶活|偶像|闪耀路标|俄罗斯方块|泡泡龙|噗哟噗哟|雷顿教授|幽灵诡计|瓦里奥制造|转转瓦里奥|魔塔|推箱子|扫雷|数独|棋|钓鱼|宠物|任天狗|电子宠物|涂鸦|派对|马里奥派对|财富磨坊|风车磨坊)/i,
  ],
];

function inferGenres(entry) {
  if (Array.isArray(entry.genres) && entry.genres.length > 0) return entry.genres;
  const pmHits = pmGenreMap[String(entry.slug || "").toLowerCase()];
  if (Array.isArray(pmHits) && pmHits.length > 0) return pmHits;

  const text = [
    entry.title,
    entry.originalTitle,
    ...(entry.videos ?? []).map((v) => v.title),
  ]
    .filter(Boolean)
    .join(" ");

  const matched = [];
  for (const [genre, re] of genreRules) {
    if (re.test(text)) {
      matched.push(genre);
      if (matched.length >= 2) break;
    }
  }
  return matched.length > 0 ? matched : ["其他佳作"];
}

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

  // BananaOS ports target the listed devices, not the entire Linux handheld family.
  if (entry.kind === "开源引擎移植" && raw.size > 0 && /\bBananaOS\b/i.test(systemsText)) {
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
  : { ports: [], hans: [], remakes: [] };
const newPortSlugs = new Set(newBatch.ports ?? []);
const newHansSlugs = new Set(newBatch.hans ?? []);
const newRemakeSlugs = new Set(newBatch.remakes ?? []);

const allPorts = readDir("content/ports").map((entry) => ({
  ...entry,
  status: normalizePortStatus(entry),
  deviceSlugs: expandPortDeviceSlugs(entry),
  genres: inferGenres(entry),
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
  genres: inferGenres(entry),
}));

function expandRemakeDeviceSlugs(entry) {
  const systems = entry.systems ?? [];
  const sysSet = new Set(systems);
  const out = new Set(entry.deviceSlugs ?? []);
  if (sysSet.has("PC") || sysSet.has("PS3")) {
    for (const s of pcHandhelds) out.add(s);
  }
  if (sysSet.has("Android")) {
    for (const s of androidHandhelds) out.add(s);
  }
  if (sysSet.has("Switch")) {
    out.add("nintendo-switch");
    for (const s of pcHandhelds) out.add(s);
  }
  if (sysSet.has("3DS")) {
    out.add("nintendo-3ds");
    for (const s of androidHandhelds) out.add(s);
  }
  if (sysSet.has("NDS")) {
    out.add("nintendo-ds");
    out.add("nintendo-3ds");
    for (const s of androidHandhelds) out.add(s);
  }
  if (sysSet.has("PSV")) {
    out.add("ps-vita");
    for (const s of androidHandhelds) out.add(s);
  }
  if (sysSet.has("PS2") || sysSet.has("PSP")) {
    for (const s of androidHandhelds) out.add(s);
    for (const s of pcHandhelds) out.add(s);
  }
  if (systems.some((s) => linuxRetroSystems.has(s))) {
    for (const s of linuxRetroHandhelds) out.add(s);
    for (const s of androidHandhelds) out.add(s);
  }
  if (out.size === 0) {
    for (const s of pcHandhelds) out.add(s);
  }
  return [...out];
}

const remakesDir = path.join(root, "content/remakes");
const allRemakes = fs.existsSync(remakesDir)
  ? readDir("content/remakes").map((entry) => ({
      ...entry,
      deviceSlugs: expandRemakeDeviceSlugs(entry),
      genres: inferGenres(entry),
    }))
  : [];

const ports = allPorts.filter((p) => !newPortSlugs.has(p.slug));
const newPorts = allPorts.filter((p) => newPortSlugs.has(p.slug));
const hansEntries = allHansEntries.filter((h) => !newHansSlugs.has(h.slug));
const newHansEntries = allHansEntries.filter((h) => newHansSlugs.has(h.slug));
const remakes = allRemakes.filter((r) => !newRemakeSlugs.has(r.slug));
const newRemakes = allRemakes.filter((r) => newRemakeSlugs.has(r.slug));

const devices = readDir("content/devices").map(normalizeDevice);
const meta = JSON.parse(fs.readFileSync(path.join(root, "content/meta.json"), "utf8"));

const PORT_SHARDS = 6;
const HANS_SHARDS = 10;
const REMAKE_SHARDS = 6;

function shardList(list, count) {
  const size = Math.ceil(list.length / count);
  return Array.from({ length: count }, (_, i) => list.slice(i * size, (i + 1) * size));
}

const portShards = shardList(newPorts, PORT_SHARDS);
const hansShards = shardList(newHansEntries, HANS_SHARDS);
const remakeShards = shardList(newRemakes, REMAKE_SHARDS);

writeJson("ports.json", ports);
writeJson("new-ports.json", newPorts);
portShards.forEach((chunk, i) => writeJson(`new-ports-${i + 1}.json`, chunk));
writeJson("hans-entries.json", hansEntries);
writeJson("new-hans.json", newHansEntries);
hansShards.forEach((chunk, i) => writeJson(`new-hans-${i + 1}.json`, chunk));
writeJson("remakes.json", remakes);
writeJson("new-remakes.json", newRemakes);
remakeShards.forEach((chunk, i) => writeJson(`new-remakes-${i + 1}.json`, chunk));
writeJson("hans-groups.json", hansGroups);
writeJson("devices.json", devices);
writeJson("meta.json", meta);

console.log(
  `catalog built: ${ports.length} ports (+${newPorts.length} new: ${portShards.map((c) => c.length).join("/")}), ${hansEntries.length} hans (+${newHansEntries.length} new: ${hansShards.map((c) => c.length).join("/")}), ${remakes.length} remakes (+${newRemakes.length} new: ${remakeShards.map((c) => c.length).join("/")}), ${hansGroups.length} groups, ${devices.length} devices`,
);

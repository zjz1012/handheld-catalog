export type SectionId = "ports" | "hans" | "devices";
export type DeviceKind = "opensource" | "hardware";
export type OsFamily = "Linux" | "Android" | "Windows" | "SteamOS";
export type PortStatus = "可玩" | "需调整" | "双屏适配" | "待复测";
export type HansStatus = "已发布" | "维护中" | "进行中";
export type HansKind = "游戏汉化" | "系统汉化" | "汉化工具";
export type FileNeed = "需自备正版文件" | "开源可直接运行" | "模拟器需自备游戏数据";

export type Device = {
  slug: string;
  name: string;
  brand: string;
  group: DeviceKind;
  os: OsFamily[];
  systems: string[];
  dualScreen: boolean;
  chip: string;
  ram: string;
  display: string;
  summary: string;
  notes: string[];
};

export type VideoRef = {
  bvid: string;
  title: string;
  author: string;
  published: string;
  url: string;
  why: string;
};

export type PortEntry = {
  slug: string;
  title: string;
  originalTitle: string;
  kind: "PortMaster 移植" | "开源引擎移植" | "双屏模拟适配";
  status: PortStatus;
  fileNeed: FileNeed;
  porter: string;
  summary: string;
  requirements: string[];
  knownIssues: string[];
  deviceSlugs: string[];
  systems: string[];
  dualScreenRelevant: boolean;
  videos: VideoRef[];
  sources: { label: string; detail: string }[];
  updated: string;
};

export const collectedOn = "2026-12-24";

export const devices: Device[] = [
  {
    slug: "rg34xx-sp",
    name: "RG34XX SP",
    brand: "Anbernic",
    group: "opensource",
    os: ["Linux"],
    systems: ["Knulli", "ROCKNIX", "muOS"],
    dualScreen: false,
    chip: "Allwinner H700",
    ram: "2.0GB",
    display: "720x480 翻盖单屏",
    summary:
      "H700 翻盖开源掌机。PortMaster 支持列表收录该机，Hollow Knight 移植页也把它当作实测机型之一。",
    notes: [
      "翻盖形态，主游戏画面仍是单屏。",
      "PortMaster 标注支持 Knulli、ROCKNIX、muOS。",
    ],
  },
  {
    slug: "rg353",
    name: "RG353 M/V/P",
    brand: "Anbernic",
    group: "opensource",
    os: ["Linux"],
    systems: ["ArkOS"],
    dualScreen: false,
    chip: "RK3566",
    ram: "2.0GB",
    display: "640x480",
    summary:
      "RK3566 开源掌机系列。B 站有面向 RG353M / RG353V 的 Ports 安装教程，示例包括星露谷物语和忍者神龟：史莱德的复仇。",
    notes: ["PortMaster 支持页写明该系列在 ArkOS 上可运行 PortMaster。"],
  },
  {
    slug: "r36s",
    name: "R36S",
    brand: "Game Console",
    group: "opensource",
    os: ["Linux"],
    systems: ["AmberELEC", "ArkOS", "ROCKNIX"],
    dualScreen: false,
    chip: "RK3326",
    ram: "1.0GB",
    display: "640x480",
    summary:
      "常见的 RK3326 开源掌机。PortMaster 支持列表收录，适合作为低内存机型对照。",
    notes: [
      "内存 1GB，部分移植会受内存限制。",
      "样板暂未绑定可公开核对的单款实测视频。",
    ],
  },
  {
    slug: "trimui-smart-pro",
    name: "TrimUI Smart Pro",
    brand: "TrimUI",
    group: "opensource",
    os: ["Linux"],
    systems: ["KNULLI", "TrimUI"],
    dualScreen: false,
    chip: "A133PLUS",
    ram: "1.0GB",
    display: "1280x720",
    summary: "PortMaster 支持列表中的 TrimUI 机型，系统栏目标注 KNULLI 与 TrimUI。",
    notes: ["宽屏 720P，移植画面比例需要单独看。"],
  },
  {
    slug: "rg-ds",
    name: "RG DS / RG DS Plus",
    brand: "Anbernic",
    group: "opensource",
    os: ["Linux", "Android"],
    systems: ["Android 14", "BananaOS", "Linux"],
    dualScreen: true,
    chip: "RK3568",
    ram: "RG DS 3GB / RG DS Plus 1GB",
    display: "双屏翻盖，RG DS 为双 4 寸，Plus 为双 4.3 寸",
    summary:
      "开源双屏掌机。BananaOS 专为这两台机器做双屏 Linux 系统，公开视频记录了简体中文维护版。",
    notes: [
      "RG DS 官方规格含 Android 14，也有 Linux 配置。",
      "RG DS Plus 官方规格为 Linux，双屏分辨率更高。",
    ],
  },
  {
    slug: "mangmi-air-x-pro",
    name: "芒米 Air X Pro",
    brand: "Mangmi",
    group: "hardware",
    os: ["Android"],
    systems: ["Android"],
    dualScreen: false,
    chip: "骁龙 865",
    ram: "公开视频未完整列出",
    display: "Android 掌机",
    summary:
      "2026 年 12 月有公开视频在这台骁龙 865 掌机上连测 30 多款移植游戏，并提到移植游戏对内存的要求低于部分模拟器场景。",
    notes: [
      "视频作者建议移植游戏准备约 8G 空间，模拟器场景建议 12G 以上。",
      "驱动建议来自该视频简介：Turnip Gen8 V39、TurnipZ-0.4.0。",
    ],
  },
  {
    slug: "ayn-thor",
    name: "AYN Thor",
    brand: "AYN",
    group: "hardware",
    os: ["Android"],
    systems: ["Android"],
    dualScreen: true,
    chip: "骁龙 8 Gen 2",
    ram: "公开评测常见 8G / 16G 版本",
    display: "双屏翻盖",
    summary:
      "安卓双屏掌机。公开评测集中在 3DS / NDS 双屏模拟，以及上屏游戏、下屏攻略这类副屏用法。",
    notes: [
      "双屏主要用于还原上下屏掌机体验。",
      "样板把它放在机型库，方便和移植区、汉化组对照。",
    ],
  },
  {
    slug: "ayaneo-pocket-ds",
    name: "AYANEO Pocket DS",
    brand: "AYANEO",
    group: "hardware",
    os: ["Android"],
    systems: ["Android"],
    dualScreen: true,
    chip: "公开评测未在样板中单列",
    ram: "公开评测未在样板中单列",
    display: "双屏翻盖",
    summary:
      "安卓双屏掌机。有公开视频专门讲 3DS 模拟器设置，包括双屏布局和副屏显示下屏。",
    notes: ["样板收录的是双屏设置与评测视频，不是游戏包。"],
  },
  {
    slug: "ayaneo-flip-1s-ds",
    name: "AYANEO Flip 1S DS",
    brand: "AYANEO",
    group: "hardware",
    os: ["Windows"],
    systems: ["Windows"],
    dualScreen: true,
    chip: "Ryzen AI 9 HX 370",
    ram: "公开资料未在样板中单列",
    display: "7 英寸主屏 + 4.5 英寸副屏",
    summary:
      "Windows 翻盖双屏掌机。官方介绍强调副屏可作扩展屏，公开评测常把它和 3DS 双屏体验放在一起讨论。",
    notes: ["副屏是 Windows 扩展屏，用法和安卓双屏模拟器布局不同。"],
  },
];

export const ports: PortEntry[] = [
  {
    slug: "stardew-valley",
    title: "星露谷物语",
    originalTitle: "Stardew Valley Compatibility",
    kind: "PortMaster 移植",
    status: "需调整",
    fileNeed: "需自备正版文件",
    porter: "Johnny on Flame",
    summary:
      "PortMaster 上的兼容版移植。页面写明需要玩家自备 Steam 或 GOG 的 Compatibility 版本文件，再拷到掌机对应目录。",
    requirements: [
      "先在 PortMaster 安装该移植。",
      "自备 Stardew Valley Compatibility 版本，Steam 与 GOG 均可。",
      "把正版游戏数据复制到 stardewvalley/gamedata。",
      "架构要求 aarch64，运行时为 mono-6.12。",
    ],
    knownIssues: [
      "这是兼容版移植，和后来的 Mainline 移植不是同一条。",
      "2023 年的 RG353 教程仍可参考安装思路，系统版本可能已经变化，标为待复测更稳妥。",
    ],
    deviceSlugs: ["rg353", "rg34xx-sp", "r36s", "trimui-smart-pro"],
    systems: ["ArkOS", "Knulli", "ROCKNIX", "muOS"],
    dualScreenRelevant: false,
    videos: [
      {
        bvid: "BV1HT41117PZ",
        title: "rg353系列玩ports移植游戏教程，例如星露谷，忍者神龟史莱德的复仇这些",
        author: "B站公开教程",
        published: "2023-01-29",
        url: "https://www.bilibili.com/video/BV1HT41117PZ/",
        why: "面向 RG353M / RG353V 的 Ports 安装演示，标题直接点名星露谷。",
      },
    ],
    sources: [
      {
        label: "PortMaster 条目",
        detail:
          "Stardew Valley Compatibility，Files Required，更新于 2026-06-22。",
      },
    ],
    updated: "2026-06-22",
  },
  {
    slug: "celeste",
    title: "Celeste",
    originalTitle: "Celeste",
    kind: "PortMaster 移植",
    status: "需调整",
    fileNeed: "需自备正版文件",
    porter: "Johnny on Flame",
    summary:
      "PortMaster 移植。需要 itch.io 的 Linux 无 DRM 版，或 Epic 的 Windows 版文件，首次启动会做一段时间的准备工作。",
    requirements: [
      "通过 PortMaster 安装移植。",
      "自备 Celeste 的 itch.io Linux 版或 Epic Windows 版。",
      "把游戏数据复制到 celeste/gamedata。",
      "首次运行设置需要几分钟。",
    ],
    knownIssues: ["Steam 版不在该移植页列出的可用文件来源里。"],
    deviceSlugs: ["rg34xx-sp", "rg353", "trimui-smart-pro"],
    systems: ["PortMaster 支持的 Linux 定制系统"],
    dualScreenRelevant: false,
    videos: [],
    sources: [
      {
        label: "PortMaster 条目",
        detail: "Celeste，Files Required，更新于 2025-05-08。",
      },
    ],
    updated: "2025-05-08",
  },
  {
    slug: "balatro",
    title: "小丑牌",
    originalTitle: "Balatro",
    kind: "PortMaster 移植",
    status: "需调整",
    fileNeed: "需自备正版文件",
    porter: "nkahoang, Guandor, juanvillacortac",
    summary:
      "面向小屏 Linux 掌机重做了界面的 Balatro 移植。玩家自备 Steam 版后，只需复制一个文件。",
    requirements: [
      "设备需已安装 PortMaster。",
      "自备 Steam 版 Balatro。",
      "Windows 复制 Balatro.exe，macOS 复制 Balatro.love。",
      "支持 aarch64 与 armhf。",
    ],
    knownIssues: [
      "小屏布局会关掉部分桌面特效，画面和电脑版不完全一样。",
      "首次启动会询问布局、字体、性能选项和帧率上限。",
    ],
    deviceSlugs: ["rg34xx-sp", "rg353", "r36s", "trimui-smart-pro"],
    systems: ["PortMaster 支持的 Linux 定制系统"],
    dualScreenRelevant: false,
    videos: [],
    sources: [
      {
        label: "PortMaster 条目",
        detail: "Balatro，Files Required，更新于 2026-12-06。",
      },
    ],
    updated: "2026-12-06",
  },
  {
    slug: "hollow-knight",
    title: "空洞骑士",
    originalTitle: "Hollow Knight",
    kind: "PortMaster 移植",
    status: "可玩",
    fileNeed: "需自备正版文件",
    porter: "wild1walker",
    summary:
      "PortMaster 移植，使用 Unity 的 Android player 在 Linux 掌机上原生运行。官方页写明需要自备 GOG 或 Steam 的 Linux 版，并给出 RG34XX-SP 的场景帧率记录。",
    requirements: [
      "自备 Hollow Knight Linux 版。",
      "把 GOG 安装包或游戏目录放到 ports/hollowknight/gamedata。",
      "首次启动会在掌机上构建游戏，大约一到三小时。",
      "需要 64 位 ARM 系统与 GLES 3。",
    ],
    knownIssues: [
      "官方页记录：关闭远景模糊后，Greenpath 在 RG34XX-SP 上约从 53 fps 到 56 fps。",
      "已测试系统包括 AmberELEC、dArkOS、muOS、Knulli、ROCKNIX。",
    ],
    deviceSlugs: ["rg34xx-sp"],
    systems: ["AmberELEC", "muOS", "Knulli", "ROCKNIX"],
    dualScreenRelevant: false,
    videos: [],
    sources: [
      {
        label: "PortMaster 条目",
        detail: "Hollow Knight，Files Required，2026-11-22 加入。",
      },
    ],
    updated: "2026-11-22",
  },
  {
    slug: "cuphead",
    title: "茶杯头",
    originalTitle: "Cuphead",
    kind: "PortMaster 移植",
    status: "需调整",
    fileNeed: "需自备正版文件",
    porter: "wild1walker",
    summary:
      "PortMaster 移植。必须使用 macOS 版 1.3.4 的 GOG 或 Steam 文件，Windows 版不能用。首次构建可能要一到数小时。",
    requirements: [
      "自备 Cuphead macOS 1.3.4，可含 DLC。",
      "把 GOG 的 .pkg 或 Cuphead.app 放到 ports/cuphead/gamedata。",
      "构建期间大约需要 10GB 空闲空间。",
      "架构 aarch64。",
    ],
    knownIssues: [
      "Windows 版因 Direct3D 着色器无法用于该移植。",
      "Steam 成就和云存档不可用。",
    ],
    deviceSlugs: ["rg34xx-sp"],
    systems: ["PortMaster 支持的 Linux 定制系统"],
    dualScreenRelevant: false,
    videos: [],
    sources: [
      {
        label: "PortMaster 条目",
        detail: "Cuphead，Files Required，2026-11-02 加入。",
      },
    ],
    updated: "2026-11-02",
  },
  {
    slug: "dead-cells",
    title: "死亡细胞",
    originalTitle: "Dead Cells",
    kind: "PortMaster 移植",
    status: "需调整",
    fileNeed: "需自备正版文件",
    porter: "bmdhacks",
    summary:
      "PortMaster 移植。需要 Linux 版文件；首次在掌机上打补丁可能要 4 到 8 小时。GOG 版可带 DLC，Steam 版目前只支持本体。",
    requirements: [
      "GOG：放入 Linux 安装包，或复制 res.pak 与 hlboot.dat。",
      "Steam：需自行取得对应 depot 中的 res.pak 与 hlboot.dat。",
      "首次启动请接通电源，中断后可以继续。",
    ],
    knownIssues: [
      "首次补丁时间很长，不适合当作即开即玩条目。",
      "Steam 副本目前无法带上 DLC。",
    ],
    deviceSlugs: ["rg34xx-sp", "r36s", "rg353"],
    systems: ["ROCKNIX 等 PortMaster 支持系统"],
    dualScreenRelevant: false,
    videos: [],
    sources: [
      {
        label: "PortMaster 条目",
        detail: "Dead Cells，Files Required，更新于 2026-08-19。",
      },
    ],
    updated: "2026-08-19",
  },
  {
    slug: "half-life",
    title: "半条命",
    originalTitle: "Half-Life",
    kind: "开源引擎移植",
    status: "需调整",
    fileNeed: "需自备正版文件",
    porter: "kloptops",
    summary:
      "基于 Xash3D 分支的 PortMaster 移植。需要自备 Steam 版 Half-Life 的 valve 目录，也可另行放入资料片文件。",
    requirements: [
      "自备 Steam 版 Half-Life。",
      "把 valve 目录复制到 ports/Half-Life/valve。",
      "支持 aarch64 与 armhf。",
    ],
    knownIssues: ["资料片需要各自对应的游戏文件。"],
    deviceSlugs: ["rg353", "rg34xx-sp", "r36s"],
    systems: ["PortMaster 支持的 Linux 定制系统"],
    dualScreenRelevant: false,
    videos: [],
    sources: [
      {
        label: "PortMaster 条目",
        detail: "Half-Life，Files Required，更新于 2025-10-04。",
      },
    ],
    updated: "2025-10-04",
  },
  {
    slug: "android-native-ports",
    title: "安卓掌机原生移植合集",
    originalTitle: "Android native / recompiled ports",
    kind: "开源引擎移植",
    status: "待复测",
    fileNeed: "需自备正版文件",
    porter: "多名社区作者，条目按视频盘点整理",
    summary:
      "样板先用两条公开视频做入口：一条在芒米 Air X Pro 上连测 30 多款移植，一条盘点 30 多款登陆安卓的静态重编译与原生移植。具体到单款游戏，还需要按视频时间戳拆条。",
    requirements: [
      "先确认目标掌机是 Android，以及内存和存储是否够用。",
      "多数商业游戏仍需自备正版数据，图鉴不提供安装包。",
    ],
    knownIssues: [
      "合集视频覆盖面大，单款结论必须以对应片段为准。",
      "驱动和系统版本变化后需要复测。",
    ],
    deviceSlugs: ["mangmi-air-x-pro"],
    systems: ["Android"],
    dualScreenRelevant: false,
    videos: [
      {
        bvid: "BV1Zo1azpEhd",
        title: "骁龙865实测30多个移植游戏！芒米 Air X Pro究竟如何？",
        author: "B站公开评测",
        published: "2026-12-05",
        url: "https://www.bilibili.com/video/BV1Zo1azpEhd/",
        why: "同一台骁龙 865 掌机连测多款移植，适合作为安卓移植入口。",
      },
      {
        bvid: "BV1AF1zz1E3J",
        title: "30+款PC与主机游戏登陆安卓：最新静态重编译与原生移植游戏性能与画面测试",
        author: "B站公开盘点",
        published: "2026-12-02",
        url: "https://www.bilibili.com/video/BV1AF1zz1E3J/",
        why: "盘点安卓端静态重编译与原生移植，简介提到 GTA 系列、丝之歌等作品。",
      },
    ],
    sources: [
      {
        label: "B站公开视频标题与简介",
        detail: "样板只整理公开标题、日期和简介中的机型信息。",
      },
    ],
    updated: "2026-12-05",
  },
  {
    slug: "3ds-dual-screen",
    title: "3DS 双屏模拟",
    originalTitle: "Nintendo 3DS dual-screen play",
    kind: "双屏模拟适配",
    status: "双屏适配",
    fileNeed: "模拟器需自备游戏数据",
    porter: "社区模拟器与掌机评测",
    summary:
      "这不是 PortMaster 移植，而是双屏掌机上的 3DS 体验。样板把它单独列出，方便按“是否双屏”筛选。公开视频覆盖 AYN Thor、AYANEO Pocket DS 和 Flip 1S DS。",
    requirements: [
      "需要双屏掌机，或能把上下屏分别映射到主屏和副屏。",
      "模拟器需自行配置屏幕布局。",
      "游戏数据需来自玩家合法持有的来源。",
    ],
    knownIssues: [
      "安卓双屏和 Windows 扩展屏的设置路径不同。",
      "同一模拟器在不同机型上的布局选项名称可能不一样。",
    ],
    deviceSlugs: ["ayn-thor", "ayaneo-pocket-ds", "ayaneo-flip-1s-ds", "rg-ds"],
    systems: ["Android", "Windows"],
    dualScreenRelevant: true,
    videos: [
      {
        bvid: "BV1BsyaBaEqZ",
        title: "能否完美模拟3DS？18款游戏榨干骁龙8Gen2！AYN Thor全面测评",
        author: "B站公开评测",
        published: "2025-10-30",
        url: "https://www.bilibili.com/video/BV1BsyaBaEqZ/",
        why: "用 18 款游戏看 Thor 的 3DS 模拟表现。",
      },
      {
        bvid: "BV1yiWGzSEnF",
        title: "如何玩转3DS？AYANEO Pocket DS详细测评与模拟器设置",
        author: "B站公开评测",
        published: "2025-09-19",
        url: "https://www.bilibili.com/video/BV1yiWGzSEnF/",
        why: "公开简介里写了 3DS 模拟器设置和双屏布局要点。",
      },
      {
        bvid: "BV1i5GGzyEma",
        title: "次世代3DS！AYANEO FLIP 1S DS 全面测评｜新品双屏Win掌机",
        author: "B站公开评测",
        published: "2025-07-10",
        url: "https://www.bilibili.com/video/BV1i5GGzyEma/",
        why: "Windows 双屏掌机评测，适合对照副屏形态。",
      },
    ],
    sources: [
      {
        label: "B站公开评测",
        detail: "样板只引用视频标题、日期和公开简介，不转载游戏画面文件。",
      },
    ],
    updated: "2025-10-30",
  },
];

export type HansGroup = {
  slug: string;
  name: string;
  focus: string;
  summary: string;
  platforms: string[];
};

export type HansEntry = {
  slug: string;
  title: string;
  groupSlug: string;
  kind: HansKind;
  status: HansStatus;
  summary: string;
  requirements: string[];
  notes: string[];
  deviceSlugs: string[];
  systems: string[];
  dualScreenRelevant: boolean;
  videos: VideoRef[];
  sources: { label: string; detail: string }[];
  updated: string;
};

export const hansGroups: HansGroup[] = [
  {
    slug: "bananaos-zh",
    name: "BananaOS 简体中文维护",
    focus: "开源双屏系统汉化",
    summary:
      "面向 Anbernic RG DS / RG DS Plus 的 BananaOS 简体中文补充、修正与后续维护。公开视频写明汉化与维护者为 Majirefy、知喵~。",
    platforms: ["RG DS", "RG DS Plus", "BananaOS"],
  },
  {
    slug: "pb-team",
    name: "PB汉化组",
    focus: "3DS 等掌机游戏汉化",
    summary:
      "公开站点与 GitHub 收录多款 3DS 汉化项目。样板只整理组别、作品名和公开介绍，不提供补丁或游戏文件。",
    platforms: ["Nintendo 3DS"],
  },
  {
    slug: "modlogue",
    name: "猫多乐-Modlogue汉化组",
    focus: "GB / GBC / GBA / SFC 汉化",
    summary:
      "B 站公开空间持续发布掌机与部分家用机汉化演示。样板把它作为汉化组入驻样例，方便按平台查看。",
    platforms: ["GB", "GBC", "GBA", "SFC"],
  },
  {
    slug: "ai-translation",
    name: "开源掌机 AI 翻译",
    focus: "汉化工具与实测",
    summary:
      "把开源掌机上的实时翻译实测单独成组，方便和人工汉化组作品分开看。样板只收录公开视频里的测试范围。",
    platforms: ["FC", "GB", "GBA", "SFC", "MD", "PS1", "PS2"],
  },
];

export const hansEntries: HansEntry[] = [
  {
    slug: "bananaos-zh-cn",
    title: "BananaOS 简体中文",
    groupSlug: "bananaos-zh",
    kind: "系统汉化",
    status: "维护中",
    summary:
      "BananaOS 是针对 RG DS / RG DS Plus 的轻量双屏 Linux 系统。2026 年 12 月的公开视频介绍了简体中文维护版：同步官方 0.6.0，补全界面词条，并继续后续中文特供更新。",
    requirements: [
      "适配机型为 RG DS / RG DS Plus。",
      "这是系统界面汉化，不是单款游戏汉化。",
      "上游原项目与中文维护项目均在公开仓库说明中出现。",
    ],
    notes: [
      "公开视频写明本次补全 1,002 条，合计 2,844 条界面词条。",
      "后续还有 0.7.0、0.8.0、0.8.1 中文特供版公开视频。",
      "双屏机上的系统汉化，和游戏汉化分开看更清楚。",
    ],
    deviceSlugs: ["rg-ds"],
    systems: ["BananaOS"],
    dualScreenRelevant: true,
    videos: [
      {
        bvid: "BV1KekrzJEze",
        title: "RG DS / DS Plus 玩家看过来！BananaOS 中文汉化更新发布了！",
        author: "知喵~",
        published: "2026-12-04",
        url: "https://www.bilibili.com/video/BV1KekrzJEze/",
        why: "介绍 BananaOS 简体中文维护版、适配机型和汉化维护者。",
      },
      {
        bvid: "BV1sZUVzDEsE",
        title: "RG DS/DSP必升！BananaOS 0.8.1中文特供版来了",
        author: "知喵~",
        published: "2026-12-19",
        url: "https://www.bilibili.com/video/BV1sZUVzDEsE/",
        why: "后续中文特供版更新，可对照系统汉化是否仍在维护。",
      },
    ],
    sources: [
      {
        label: "B站公开视频简介",
        detail: "写明适配机型、版本号、汉化维护者，以及开源项目名称。",
      },
    ],
    updated: "2026-12-19",
  },
  {
    slug: "animal-crossing-amiibo-plus",
    title: "一起来吧！动物之森 amiibo+",
    groupSlug: "pb-team",
    kind: "游戏汉化",
    status: "已发布",
    summary:
      "PB汉化组公开过的 3DS 汉化作品。B 站有对应汉化版演示，简介列出监制与技术支援人员。样板只记录汉化情况和视频出处。",
    requirements: [
      "面向 Nintendo 3DS。",
      "需要玩家自备原版游戏数据。",
      "图鉴不提供汉化补丁或游戏文件。",
    ],
    notes: [
      "公开视频提到加入拼音输入法，并汉化了说明书。",
      "双屏掌机上玩 3DS 汉化时，仍要单独看模拟器或实机环境。",
    ],
    deviceSlugs: ["ayn-thor", "ayaneo-pocket-ds", "ayaneo-flip-1s-ds", "rg-ds"],
    systems: ["Nintendo 3DS", "双屏掌机模拟环境"],
    dualScreenRelevant: true,
    videos: [
      {
        bvid: "BV1Qq4y1d7cR",
        title: "3DS游戏《一起来吧！动物之森 amiibo+》汉化版V1.0",
        author: "B站公开演示",
        published: "2021-10-15",
        url: "https://www.bilibili.com/video/BV1Qq4y1d7cR/",
        why: "PB汉化组相关的 3DS 汉化演示，简介列出汉化人员。",
      },
    ],
    sources: [
      {
        label: "B站公开视频",
        detail: "标题与简介可核对作品名、汉化组和版本。",
      },
      {
        label: "PB汉化组公开站点",
        detail: "站点列出多款 3DS 汉化作品及版本信息。",
      },
    ],
    updated: "2021-10-15",
  },
  {
    slug: "pb-3ds-catalog",
    title: "PB汉化组 3DS 作品目录",
    groupSlug: "pb-team",
    kind: "游戏汉化",
    status: "已发布",
    summary:
      "PB汉化组公开站点列出《生化危机：雇佣兵3D》《名侦探柯南：木偶交响曲》《冒险岛：命运的少女》等 3DS 汉化作品。样板先收成一组目录，方便以后按作品拆条。",
    requirements: [
      "每款作品都需要对应原版游戏。",
      "先看汉化组和版本，再决定是否继续追踪单作。",
    ],
    notes: [
      "公开站点停留在较早年份的作品列表，后续作品需要继续补。",
      "合集视频常夹带资源分享，样板不收录这类下载向内容。",
    ],
    deviceSlugs: ["ayn-thor", "ayaneo-pocket-ds"],
    systems: ["Nintendo 3DS"],
    dualScreenRelevant: true,
    videos: [],
    sources: [
      {
        label: "PB汉化组公开站点与 GitHub",
        detail: "可核对组名、作品名和部分公开仓库。",
      },
    ],
    updated: "2017-12-18",
  },
  {
    slug: "modlogue-handheld",
    title: "Modlogue 掌机汉化动态",
    groupSlug: "modlogue",
    kind: "游戏汉化",
    status: "维护中",
    summary:
      "猫多乐-Modlogue汉化组的 B 站空间在 2026 年 11 月到 12 月仍在发布 GB、GBC、GBA、SFC 汉化演示。样板先收组别和平台，单作视频待你后续逐条整理。",
    requirements: [
      "按原平台区分 GB / GBC / GBA / SFC。",
      "开源掌机能否直接运行，还要看系统和模拟器。",
    ],
    notes: [
      "公开空间可见近期作品包括 GBC、GBA、SFC 汉化发布演示。",
      "样板暂未拆到每一支视频的 BV 号，避免把未核对的条目写死。",
    ],
    deviceSlugs: ["rg34xx-sp", "rg353", "r36s", "trimui-smart-pro"],
    systems: ["GB", "GBC", "GBA", "SFC"],
    dualScreenRelevant: false,
    videos: [],
    sources: [
      {
        label: "B站公开空间",
        detail: "猫多乐-Modlogue汉化组空间可见近期汉化发布标题与日期。",
      },
    ],
    updated: "2026-12-06",
  },
  {
    slug: "opensource-ai-translation",
    title: "开源掌机 AI 翻译实测",
    groupSlug: "ai-translation",
    kind: "汉化工具",
    status: "已发布",
    summary:
      "这不是传统汉化组作品，而是开源掌机上的 AI 翻译实测。公开视频测试了 FC、GB、GBA、SFC、MD、PS1、PS2 等平台的若干作品，适合放在汉化组旁边，作为另一种中文化路径。",
    requirements: [
      "依赖掌机或配套工具的实时翻译能力。",
      "效果因游戏文本和字体而异，不能直接等同于人工汉化完成度。",
    ],
    notes: [
      "视频简介列出测试作品，包括 FC 甜蜜之家、GBA 分裂细胞、SFC 勇者斗恶龙5 等。",
      "样板把它标成汉化工具，避免和汉化组正式作品混在一起。",
    ],
    deviceSlugs: ["rg34xx-sp", "trimui-smart-pro", "r36s"],
    systems: ["开源掌机系统"],
    dualScreenRelevant: false,
    videos: [
      {
        bvid: "BV1oyTNzVEi7",
        title: "开源掌机AI翻译游戏实测！7款经典游戏汉化效果如何？",
        author: "B站公开实测",
        published: "2025-06-06",
        url: "https://www.bilibili.com/video/BV1oyTNzVEi7/",
        why: "公开简介列出测试平台和作品，适合作为 AI 汉化效果入口。",
      },
    ],
    sources: [
      {
        label: "B站公开视频简介",
        detail: "列出测试平台与作品名称。",
      },
    ],
    updated: "2025-06-06",
  },
];

export const videos: VideoRef[] = [
  ...ports.flatMap((port) => port.videos),
  ...hansEntries.flatMap((entry) => entry.videos),
  {
    bvid: "BV12zWrzgEd1",
    title: "AYN索尔 双屏机 真好玩～",
    author: "B站公开上手",
    published: "2025-10-17",
    url: "https://www.bilibili.com/video/BV12zWrzgEd1/",
    why: "Thor 双屏上手和双屏游戏演示。",
  },
  {
    bvid: "BV1zAkXBJEXv",
    title: "AYN Thor 索尔 vs AYANEO Pocket DS 完全对比评测",
    author: "Retro Game Corps / 机翻中字",
    published: "2025-11-09",
    url: "https://www.bilibili.com/video/BV1zAkXBJEXv/",
    why: "两台安卓双屏掌机对照。",
  },
  {
    bvid: "BV1dmazzvEGH",
    title: "双屏大机，软件牛批：AYANEO Pocket DS的特别之处详细评测！",
    author: "B站公开评测",
    published: "2025-09-04",
    url: "https://www.bilibili.com/video/BV1dmazzvEGH/",
    why: "Pocket DS 双屏与软件体验评测。",
  },
  {
    bvid: "BV1WD1FzMEhh",
    title: "Switch 2原生移植大爆发！12个项目大盘点！",
    author: "知喵~",
    published: "2026-11-25",
    url: "https://www.bilibili.com/video/BV1WD1FzMEhh/",
    why: "知喵~ 第 50 期，盘点 Switch 2 跨平台运行项目，可挂到图鉴相关视频。",
  },
  {
    bvid: "BV1V2yizXES2",
    title: "买开源掌机总纠结？我给659台掌机做了个选机工具箱，十一月大更新！",
    author: "知喵~",
    published: "2026-11-26",
    url: "https://www.bilibili.com/video/BV1V2yizXES2/",
    why: "已有的掌机 Toy 选机工具，可和移植图鉴互相跳转。",
  },
  {
    bvid: "BV1D6mMYeEJh",
    title: "开源掌机系统 muOS 安装和使用教程",
    author: "Retro Game Corps / 机翻中字",
    published: "2024-10-16",
    url: "https://www.bilibili.com/video/BV1D6mMYeEJh/",
    why: "开源掌机系统背景，方便理解 PortMaster 运行环境。",
  },
];

export function getDevice(slug: string) {
  return devices.find((device) => device.slug === slug);
}

export function getPort(slug: string) {
  return ports.find((port) => port.slug === slug);
}

export function getVideo(bvid: string) {
  return videos.find((video) => video.bvid === bvid);
}

export function portsForDevice(slug: string) {
  return ports.filter((port) => port.deviceSlugs.includes(slug));
}

export function getHansGroup(slug: string) {
  return hansGroups.find((group) => group.slug === slug);
}

export function getHansEntry(slug: string) {
  return hansEntries.find((entry) => entry.slug === slug);
}

export function hansForDevice(slug: string) {
  return hansEntries.filter((entry) => entry.deviceSlugs.includes(slug));
}

export function hansForGroup(slug: string) {
  return hansEntries.filter((entry) => entry.groupSlug === slug);
}

export function portTags(port: PortEntry) {
  return [
    port.kind,
    port.status,
    port.fileNeed,
    ...(port.dualScreenRelevant ? ["双屏"] : ["单屏"]),
    ...port.systems,
  ];
}

export function hansTags(entry: HansEntry) {
  const group = getHansGroup(entry.groupSlug);
  return [
    entry.kind,
    entry.status,
    ...(entry.dualScreenRelevant ? ["双屏"] : ["单屏"]),
    ...(group ? [group.name] : []),
    ...entry.systems,
  ];
}

export function deviceTags(device: Device) {
  return [
    device.group === "opensource" ? "开源掌机" : "游戏硬件",
    device.dualScreen ? "双屏" : "单屏",
    ...device.os,
    ...device.systems,
  ];
}

export type SearchHit = {
  href: string;
  title: string;
  kind: string;
  summary: string;
};

export function searchCatalog(query: string): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const hits: SearchHit[] = [];

  for (const port of ports) {
    const hay = `${port.title} ${port.originalTitle} ${port.summary} ${port.porter}`.toLowerCase();
    if (hay.includes(q)) {
      hits.push({
        href: `/ports/${port.slug}`,
        title: port.title,
        kind: "移植区",
        summary: port.summary,
      });
    }
  }

  for (const entry of hansEntries) {
    const group = getHansGroup(entry.groupSlug);
    const hay = `${entry.title} ${entry.summary} ${group?.name ?? ""}`.toLowerCase();
    if (hay.includes(q)) {
      hits.push({
        href: `/hans/${entry.slug}`,
        title: entry.title,
        kind: "汉化组",
        summary: entry.summary,
      });
    }
  }

  for (const group of hansGroups) {
    const hay = `${group.name} ${group.focus} ${group.summary}`.toLowerCase();
    if (hay.includes(q)) {
      hits.push({
        href: `/groups/${group.slug}`,
        title: group.name,
        kind: "汉化组",
        summary: group.summary,
      });
    }
  }

  for (const device of devices) {
    const hay = `${device.name} ${device.brand} ${device.chip} ${device.summary}`.toLowerCase();
    if (hay.includes(q)) {
      hits.push({
        href: `/devices/${device.slug}`,
        title: device.name,
        kind: "机型库",
        summary: device.summary,
      });
    }
  }

  for (const video of videos) {
    const hay = `${video.title} ${video.author} ${video.why} ${video.bvid}`.toLowerCase();
    if (hay.includes(q)) {
      hits.push({
        href: `/videos/${video.bvid}`,
        title: video.title,
        kind: "实测视频",
        summary: video.why,
      });
    }
  }

  return hits;
}

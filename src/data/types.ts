export type SectionId = "ports" | "hans" | "devices";
export type DeviceKind = "opensource" | "hardware";
export type OsFamily = "Linux" | "Android" | "Windows" | "SteamOS" | "原厂系统";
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
  coverUrl?: string;
};

export type PortEntry = {
  slug: string;
  title: string;
  originalTitle: string;
  kind: "PortMaster 移植" | "开源引擎移植" | "安卓原生移植" | "双屏模拟适配";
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
  coverUrl?: string;
};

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

export type SearchHit = {
  href: string;
  title: string;
  kind: string;
  summary: string;
};

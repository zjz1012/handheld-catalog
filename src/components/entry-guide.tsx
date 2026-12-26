import type { HansEntry, PortEntry } from "@/data/catalog";

const BOILERPLATE_RE =
  /^(先在支持 PortMaster 的 Linux 掌机系统中安装该移植|商业游戏需自备正版|开源作品可按公开移植页直接运行|开源可直接运行，图鉴不提供游戏文件|先确认目标掌机系统和性能|先确认目标设备是安卓掌机|不同系统和内存的表现可能不同|条目状态以公开移植页和已匹配视频为准|公开视频只能说明当时那台机器|系统更新后建议复测|同名.*移植可能有多个民间版本|驱动.*系统版本变化后需要复测|需要玩家自备原版游戏数据|本图鉴只整理公开视频和作品信息|开源掌机能否直接运行，还要看系统和模拟器|面向 |公开视频标题：)/;

function extractArch(items: string[]) {
  for (const item of items) {
    if (item.startsWith("公开架构：")) {
      return item.replace(/^公开架构：/, "").replace(/。$/, "");
    }
  }
  return "";
}

function filterUniqueNotes(items: string[] | undefined) {
  return (items ?? []).filter((item) => item && !item.startsWith("公开架构：") && !BOILERPLATE_RE.test(item));
}

function portHardwareTier(port: PortEntry) {
  if (port.dualScreenRelevant || port.kind === "双屏模拟适配") return "双屏机型体验更佳";
  if (port.kind === "安卓原生移植") return "中高端安卓掌机推荐";
  return "入门开源机可玩";
}

function portGuideText(port: PortEntry) {
  if (port.kind === "PortMaster 移植" && port.fileNeed === "开源可直接运行") {
    return "在支持 PortMaster 的开源掌机上可直接安装体验，无需额外准备商业游戏文件。";
  }
  if (port.kind === "PortMaster 移植") {
    return "需先安装对应的 PortMaster 运行环境，并按官方说明放入本人已购买的正版游戏数据。";
  }
  if (port.kind === "安卓原生移植") {
    return "面向安卓掌机的原生运行方案，实际帧率与画质受芯片、驱动和系统版本影响，建议优先对照上方实测视频。";
  }
  if (port.kind === "双屏模拟适配") {
    return "推荐在双屏掌机或高分宽屏机型上体验，注意根据游戏习惯切换主副屏布局。";
  }
  return "面向开源掌机或兼容引擎的移植方案，运行表现与芯片及系统版本相关，建议结合上方实测参考。";
}

const HIGH_PERF_PLATFORMS = new Set(["PS2", "Switch", "PSV", "DC", "NGC", "Wii"]);
const DUAL_PLATFORMS = new Set(["3DS", "NDS"]);

function hansHardwareTier(entry: HansEntry) {
  if (entry.dualScreenRelevant || entry.systems.some((s) => DUAL_PLATFORMS.has(s))) {
    return "双屏机型体验更佳";
  }
  if (entry.systems.some((s) => HIGH_PERF_PLATFORMS.has(s))) {
    return "中高端安卓/PC 推荐";
  }
  return "入门开源机可玩";
}

function hansGuideText(entry: HansEntry) {
  if (entry.kind === "系统汉化") {
    return "属于掌机系统界面汉化项目，请核对对应机型与系统版本后再参考视频说明操作。";
  }
  if (entry.kind === "汉化工具") {
    return "属于辅助翻译工具方案，实际体验受字体、分辨率与系统支持度影响。";
  }
  if (entry.dualScreenRelevant || entry.systems.some((s) => DUAL_PLATFORMS.has(s))) {
    return "推荐在双屏掌机或高分宽屏机型上体验，注意根据游戏切换上下屏或主副屏布局。";
  }
  if (entry.systems.some((s) => HIGH_PERF_PLATFORMS.has(s))) {
    return "对掌机芯片性能有一定要求，建议对照上方实测视频中的设备配置与帧率参考。";
  }
  return "主流入门级开源掌机即可流畅体验，配合对应复古模拟器核心运行。";
}

function SpecCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border/70 bg-secondary/40 px-3 py-2">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-sm font-medium text-foreground">{value}</p>
    </div>
  );
}

export function PortAboutCard({ port }: { port: PortEntry }) {
  const arch = extractArch(port.requirements) || (port.kind === "安卓原生移植" ? "Android ARM" : "以官方页为准");
  const tier = portHardwareTier(port);
  const guide = portGuideText(port);
  const customNotes = [
    ...filterUniqueNotes(port.requirements),
    ...filterUniqueNotes(port.knownIssues),
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
        <SpecCell label="移植路径" value={port.kind} />
        <SpecCell label="硬件门槛参考" value={tier} />
        <SpecCell label="文件要求" value={port.fileNeed} />
        <SpecCell label="公开架构" value={arch} />
      </div>

      <div className="rounded-md border border-primary/25 bg-primary/5 px-3.5 py-2.5 text-sm leading-6 text-foreground">
        <span className="mr-1.5 font-medium text-primary">上手指引：</span>
        {guide}
      </div>

      {customNotes.length > 0 ? (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">实测与补充说明</p>
          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-6 text-foreground">
            {customNotes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {port.videos.length === 0 ? (
        <p className="rounded-md border border-dashed border-border px-3 py-2 text-xs leading-5 text-muted-foreground">
          该条目已由开源社区公开收录，暂未匹配到 B 站中文实测视频；如果你录过这台掌机的实测，欢迎通过仓库 PR 或评论区反馈补充。
        </p>
      ) : null}

      <div className="space-y-1 border-t border-border/70 pt-3 text-xs leading-5 text-muted-foreground">
        {port.sources.map((source) => (
          <p key={source.label}>
            {source.label}：{source.detail}
          </p>
        ))}
        <p>
          合规提示：商业游戏需自备正版文件，本图鉴仅整理公开视频与作品信息；不同机型与系统表现请以实测为准。
        </p>
      </div>
    </div>
  );
}

export function HansAboutCard({ entry }: { entry: HansEntry }) {
  const tier = hansHardwareTier(entry);
  const guide = hansGuideText(entry);
  const customNotes = [
    ...filterUniqueNotes(entry.requirements),
    ...filterUniqueNotes(entry.notes),
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
        <SpecCell label="所属平台" value={entry.systems.join(" / ") || "通用"} />
        <SpecCell label="硬件门槛参考" value={tier} />
        <SpecCell label="条目类型" value={entry.kind} />
        <SpecCell label="当前状态" value={entry.status} />
      </div>

      <div className="rounded-md border border-primary/25 bg-primary/5 px-3.5 py-2.5 text-sm leading-6 text-foreground">
        <span className="mr-1.5 font-medium text-primary">体验指引：</span>
        {guide}
      </div>

      {customNotes.length > 0 ? (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">特别说明</p>
          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-6 text-foreground">
            {customNotes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="space-y-1 border-t border-border/70 pt-3 text-xs leading-5 text-muted-foreground">
        {entry.sources.map((source) => (
          <p key={source.label}>
            {source.label}：{source.detail}
          </p>
        ))}
        <p>
          合规提示：需要玩家自备原版游戏数据，本图鉴仅整理公开汉化发布与视频出处，不提供游戏或补丁下载。
        </p>
      </div>
    </div>
  );
}

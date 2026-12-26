import { useEffect } from "react";
import { BrowseDevices } from "@/components/browse-devices";
import { BrowseGames } from "@/components/browse-games";
import { BrowseHans } from "@/components/browse-hans";
import { BrowsePorts } from "@/components/browse-ports";
import { SearchResults } from "@/components/search-results";
import { getDevice, getHansEntry, getHansGroup, getPort, getVideo } from "@/data/catalog";
import { HomePicker } from "@/components/home-picker";
import { normalizeHomeConfig } from "@/data/home";
import homeConfig from "../content/home.json";
import { DeviceDetailView } from "@/views/device-detail";
import { GroupDetailView } from "@/views/group-detail";
import { HansDetailView } from "@/views/hans-detail";
import { NotFoundView } from "@/views/not-found";
import { PortDetailView } from "@/views/port-detail";
import { VideoDetailView } from "@/views/video-detail";

function detailTitleFor(pathname: string) {
  if (pathname === "/picker") return "首页选题 · 掌机巷";
  if (pathname === "/games") return "按游戏类型逛 · 掌机巷";
  if (pathname === "/ports") return "移植区 · 掌机巷";
  if (pathname === "/hans") return "汉化组 · 掌机巷";
  if (pathname === "/devices") return "机型库 · 掌机巷";
  if (pathname === "/search") return "搜索 · 掌机巷";
  if (pathname.startsWith("/ports/")) {
    const port = getPort(decodeURIComponent(pathname.slice("/ports/".length)));
    return port ? `${port.title} · 掌机巷` : "未找到条目";
  }
  if (pathname.startsWith("/hans/")) {
    const entry = getHansEntry(decodeURIComponent(pathname.slice("/hans/".length)));
    return entry ? `${entry.title} · 掌机巷` : "未找到条目";
  }
  if (pathname.startsWith("/devices/")) {
    const device = getDevice(decodeURIComponent(pathname.slice("/devices/".length)));
    return device ? `${device.name} · 掌机巷` : "未找到机型";
  }
  if (pathname.startsWith("/groups/")) {
    const group = getHansGroup(decodeURIComponent(pathname.slice("/groups/".length)));
    return group ? `${group.name} · 掌机巷` : "未找到汉化组";
  }
  if (pathname.startsWith("/videos/")) {
    const video = getVideo(decodeURIComponent(pathname.slice("/videos/".length)));
    return video ? `${video.title} · 掌机巷` : "未找到视频";
  }
  return "未找到条目";
}

export default function CatalogRoutes({
  pathname,
  query,
}: {
  pathname: string;
  query: URLSearchParams;
}) {
  useEffect(() => {
    document.title = detailTitleFor(pathname);
  }, [pathname]);

  if (pathname === "/picker") {
    return <HomePicker initialConfig={normalizeHomeConfig(homeConfig)} persist="local" />;
  }
  if (pathname === "/games") return <BrowseGames />;
  if (pathname === "/ports") return <BrowsePorts />;
  if (pathname === "/hans") return <BrowseHans />;
  if (pathname === "/devices") return <BrowseDevices />;
  if (pathname === "/search") return <SearchResults />;
  if (pathname.startsWith("/ports/")) {
    const port = getPort(decodeURIComponent(pathname.slice("/ports/".length)));
    return port ? <PortDetailView port={port} /> : <NotFoundView />;
  }
  if (pathname.startsWith("/hans/")) {
    const entry = getHansEntry(decodeURIComponent(pathname.slice("/hans/".length)));
    return entry ? <HansDetailView entry={entry} /> : <NotFoundView />;
  }
  if (pathname.startsWith("/devices/")) {
    const device = getDevice(decodeURIComponent(pathname.slice("/devices/".length)));
    return device ? <DeviceDetailView device={device} /> : <NotFoundView />;
  }
  if (pathname.startsWith("/groups/")) {
    const group = getHansGroup(decodeURIComponent(pathname.slice("/groups/".length)));
    if (!group) return <NotFoundView />;
    const page = Number.parseInt(query.get("page") || "1", 10) || 1;
    return <GroupDetailView group={group} page={page} />;
  }
  if (pathname.startsWith("/videos/")) {
    const video = getVideo(decodeURIComponent(pathname.slice("/videos/".length)));
    return video ? <VideoDetailView video={video} /> : <NotFoundView />;
  }
  return <NotFoundView />;
}

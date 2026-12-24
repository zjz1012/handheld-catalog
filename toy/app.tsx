import { useEffect, useState } from "react";
import { AuthorShelf } from "@/components/author-shelf";
import { BrowseDevices } from "@/components/browse-devices";
import { BrowseHans } from "@/components/browse-hans";
import { BrowsePorts } from "@/components/browse-ports";
import { FollowUnlockModal } from "@/components/follow-unlock-banner";
import { SearchResults } from "@/components/search-results";
import { StoreHeader } from "@/components/store-header";
import { ToyRuntime } from "@/components/toy-runtime";
import { getDevice, getHansEntry, getHansGroup, getPort, getVideo } from "@/data/catalog";
import HomePage from "@/app/page";
import { DeviceDetailView } from "@/views/device-detail";
import { GroupDetailView } from "@/views/group-detail";
import { HansDetailView } from "@/views/hans-detail";
import { NotFoundView } from "@/views/not-found";
import { PortDetailView } from "@/views/port-detail";
import { VideoDetailView } from "@/views/video-detail";

function readRoute() {
  const raw = window.location.hash.replace(/^#/, "") || "/";
  const [pathPart, queryPart = ""] = raw.split("?");
  const pathname = (pathPart.startsWith("/") ? pathPart : `/${pathPart}`).replace(/\/+$/, "") || "/";
  return { pathname, query: new URLSearchParams(queryPart) };
}

function titleFor(pathname: string) {
  if (pathname === "/") return "掌机移植图鉴";
  if (pathname === "/ports") return "移植区 · 掌机移植图鉴";
  if (pathname === "/hans") return "汉化组 · 掌机移植图鉴";
  if (pathname === "/devices") return "机型库 · 掌机移植图鉴";
  if (pathname === "/author") return "作者 · 掌机移植图鉴";
  if (pathname === "/search") return "搜索 · 掌机移植图鉴";
  if (pathname.startsWith("/ports/")) {
    const port = getPort(decodeURIComponent(pathname.slice("/ports/".length)));
    return port ? `${port.title} · 掌机移植图鉴` : "未找到条目";
  }
  if (pathname.startsWith("/hans/")) {
    const entry = getHansEntry(decodeURIComponent(pathname.slice("/hans/".length)));
    return entry ? `${entry.title} · 掌机移植图鉴` : "未找到条目";
  }
  if (pathname.startsWith("/devices/")) {
    const device = getDevice(decodeURIComponent(pathname.slice("/devices/".length)));
    return device ? `${device.name} · 掌机移植图鉴` : "未找到机型";
  }
  if (pathname.startsWith("/groups/")) {
    const group = getHansGroup(decodeURIComponent(pathname.slice("/groups/".length)));
    return group ? `${group.name} · 掌机移植图鉴` : "未找到汉化组";
  }
  if (pathname.startsWith("/videos/")) {
    const video = getVideo(decodeURIComponent(pathname.slice("/videos/".length)));
    return video ? `${video.title} · 掌机移植图鉴` : "未找到视频";
  }
  return "未找到条目";
}

function CurrentPage() {
  const [route, setRoute] = useState(readRoute);

  useEffect(() => {
    const sync = () => setRoute(readRoute());
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    if (!window.location.hash) window.history.replaceState(null, "", "#/");
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);

  useEffect(() => {
    document.title = titleFor(route.pathname);
    window.scrollTo(0, 0);
  }, [route.pathname, route.query]);

  const { pathname, query } = route;

  let pageContent = <NotFoundView />;
  if (pathname === "/") pageContent = <HomePage />;
  else if (pathname === "/ports") pageContent = <BrowsePorts />;
  else if (pathname === "/hans") pageContent = <BrowseHans />;
  else if (pathname === "/devices") pageContent = <BrowseDevices />;
  else if (pathname === "/author") pageContent = <AuthorShelf />;
  else if (pathname === "/search") pageContent = <SearchResults />;
  else if (pathname.startsWith("/ports/")) {
    const port = getPort(decodeURIComponent(pathname.slice("/ports/".length)));
    pageContent = port ? <PortDetailView port={port} /> : <NotFoundView />;
  } else if (pathname.startsWith("/hans/")) {
    const entry = getHansEntry(decodeURIComponent(pathname.slice("/hans/".length)));
    pageContent = entry ? <HansDetailView entry={entry} /> : <NotFoundView />;
  } else if (pathname.startsWith("/devices/")) {
    const device = getDevice(decodeURIComponent(pathname.slice("/devices/".length)));
    pageContent = device ? <DeviceDetailView device={device} /> : <NotFoundView />;
  } else if (pathname.startsWith("/groups/")) {
    const group = getHansGroup(decodeURIComponent(pathname.slice("/groups/".length)));
    if (group) {
      const page = Number.parseInt(query.get("page") || "1", 10) || 1;
      pageContent = <GroupDetailView group={group} page={page} />;
    }
  } else if (pathname.startsWith("/videos/")) {
    const video = getVideo(decodeURIComponent(pathname.slice("/videos/".length)));
    pageContent = video ? <VideoDetailView video={video} /> : <NotFoundView />;
  }

  return (
    <>
      {pageContent}
      <FollowUnlockModal pathname={pathname} />
    </>
  );
}

export function ToyApp() {
  return (
    <ToyRuntime>
      <StoreHeader />
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-4 pb-24 lg:py-6 lg:pb-6">
        <CurrentPage />
      </main>
      <footer className="border-t border-border bg-[var(--store-header)] pb-20 lg:pb-0">
        <div className="mx-auto max-w-[1200px] px-4 py-6 text-sm leading-6 text-muted-foreground">
          资料来自 PortMaster 公开条目、汉化组公开介绍和 B 站公开视频。商业游戏请准备对应的原版数据。视频版权归原作者。本图鉴只整理公开视频和作品信息。
        </div>
      </footer>
    </ToyRuntime>
  );
}

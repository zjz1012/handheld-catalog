import { Suspense, lazy, useEffect, useState } from "react";
import { AuthorShelf } from "@/components/author-shelf";
import { FollowUnlockModal } from "@/components/follow-unlock-banner";
import { StoreHeader } from "@/components/store-header";
import { ToyRuntime } from "@/components/toy-runtime";
import { ToyHomePage } from "./home-page";

const CatalogRoutes = lazy(() => import("./catalog-routes"));

function readRoute() {
  const raw = window.location.hash.replace(/^#/, "") || "/";
  const [pathPart, queryPart = ""] = raw.split("?");
  const pathname = (pathPart.startsWith("/") ? pathPart : `/${pathPart}`).replace(/\/+$/, "") || "/";
  return { pathname, query: new URLSearchParams(queryPart) };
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
    if (route.pathname === "/") document.title = "掌机移植图鉴";
    else if (route.pathname === "/author") document.title = "作者 · 掌机移植图鉴";
    window.scrollTo(0, 0);
  }, [route.pathname, route.query]);

  const { pathname, query } = route;

  let pageContent;
  if (pathname === "/") {
    pageContent = <ToyHomePage />;
  } else if (pathname === "/author") {
    pageContent = <AuthorShelf />;
  } else {
    pageContent = (
      <Suspense
        fallback={
          <div className="panel flex min-h-[240px] items-center justify-center p-8 text-sm text-muted-foreground">
            正在加载图鉴数据…
          </div>
        }
      >
        <CatalogRoutes pathname={pathname} query={query} />
      </Suspense>
    );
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

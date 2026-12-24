"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  getToy,
  toySupports,
  type AuthorProfileResp,
  type AuthorRangeVideo,
  type ToyContainerState,
} from "@/lib/toy";

type ToyRuntimeValue = {
  ready: boolean;
  inToy: boolean;
  author: AuthorProfileResp["data"] | null;
  authorVideos: AuthorRangeVideo[];
  coverFor: (bvid: string, fallback?: string) => string | undefined;
};

const ToyRuntimeContext = createContext<ToyRuntimeValue>({
  ready: false,
  inToy: false,
  author: null,
  authorVideos: [],
  coverFor: (_bvid, fallback) => fallback,
});

export function useToyRuntime() {
  return useContext(ToyRuntimeContext);
}

function applySafeArea(state: ToyContainerState) {
  const root = document.documentElement;
  root.style.setProperty("--toy-safe-top", `${state.safeArea.top}px`);
  root.style.setProperty("--toy-safe-right", `${state.safeArea.right}px`);
  root.style.setProperty("--toy-safe-bottom", `${state.safeArea.bottom}px`);
  root.style.setProperty("--toy-safe-left", `${state.safeArea.left}px`);
}

export function ToyRuntime({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [inToy, setInToy] = useState(false);
  const [author, setAuthor] = useState<AuthorProfileResp["data"] | null>(null);
  const [authorVideos, setAuthorVideos] = useState<AuthorRangeVideo[]>([]);

  useEffect(() => {
    let cancelled = false;
    let off: (() => void) | undefined;
    let tries = 0;

    async function boot() {
      const toy = getToy();
      if (!toy) {
        tries += 1;
        if (tries < 40) window.setTimeout(boot, 150);
        else if (!cancelled) setReady(true);
        return;
      }

      if (cancelled) return;
      const hostToy =
        window.location.pathname.startsWith("/toy/") ||
        /BiliApp/i.test(navigator.userAgent) ||
        (await toySupports("getContainerState"));
      setInToy(hostToy);
      setReady(true);

      if (hostToy && (await toySupports("getContainerState"))) {
        try {
          applySafeArea(await toy.getContainerState());
        } catch {
          // Web Toy pages have no native container; keep the normal browser layout.
        }
      }

      if (hostToy && (await toySupports("onContainerChange"))) {
        try {
          off = toy.onContainerChange((state) => applySafeArea(state));
        } catch {
          off = undefined;
        }
      }

      if (await toySupports("getAuthorProfile")) {
        try {
          const profile = await toy.getAuthorProfile();
          if (!cancelled && profile.status === "ok" && profile.data) {
            setAuthor(profile.data);
          }
        } catch {
          // Author profile is optional outside the published Toy.
        }
      }

      if (await toySupports("getAuthorVideoRange")) {
        try {
          const end = Math.floor(Date.now() / 1000);
          const range = await toy.getAuthorVideoRange({ end });
          if (!cancelled) setAuthorVideos(range.items.slice(0, 8));
        } catch {
          // Keep the static catalog covers when author videos are unavailable.
        }
      }
    }

    boot();
    return () => {
      cancelled = true;
      off?.();
    };
  }, []);

  const value = useMemo<ToyRuntimeValue>(() => {
    const liveCovers = new Map(authorVideos.map((item) => [item.bvid, item.cover]));
    return {
      ready,
      inToy,
      author,
      authorVideos,
      coverFor: (bvid, fallback) => liveCovers.get(bvid) || fallback,
    };
  }, [author, authorVideos, inToy, ready]);

  return <ToyRuntimeContext.Provider value={value}>{children}</ToyRuntimeContext.Provider>;
}

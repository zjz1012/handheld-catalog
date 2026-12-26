"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  AUTHOR_MID,
  getToy,
  openBilibiliSpace,
  toySupports,
  type AuthorProfileResp,
  type AuthorRangeVideo,
  type ToyContainerState,
} from "@/lib/toy";

export type UnlockSource = "author" | "follower" | "preview" | "locked";

type ToyRuntimeValue = {
  ready: boolean;
  inToy: boolean;
  author: AuthorProfileResp["data"] | null;
  authorVideos: AuthorRangeVideo[];
  coverFor: (bvid: string, fallback?: string) => string | undefined;
  unlocked: boolean;
  unlockSource: UnlockSource;
  refreshFollowStatus: (checkAuthorSelf?: boolean) => Promise<boolean>;
  openFollowAuthor: () => Promise<boolean>;
  enableAuthorBypass: () => void;
  disableAuthorBypass: () => void;
  myDevices: string[];
  favorites: string[];
  toggleMyDevice: (slug: string) => void;
  toggleFavorite: (key: string) => void;
  cloudSynced: boolean;
};

export const AUTHOR_BYPASS_KEY = "handheld_catalog_author_bypass";

export function readAuthorBypass() {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(AUTHOR_BYPASS_KEY) === "1";
  } catch {
    return false;
  }
}
const LOCAL_DEVICES_KEY = "handheld_catalog_my_devices";
const LOCAL_FAVS_KEY = "handheld_catalog_favorites";
const CLOUD_DEVICES_KEY = "my_devices";
const CLOUD_FAVS_KEY = "my_favs";

function readLocalList(key: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

function writeLocalList(key: string, list: string[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors.
  }
}

function encodeCloudList(list: string[], maxBytes = 950): string {
  const kept: string[] = [];
  let bytes = 0;
  for (const item of list) {
    const clean = item.trim();
    if (!clean) continue;
    const nextBytes = bytes + (kept.length > 0 ? 1 : 0) + new TextEncoder().encode(clean).length;
    if (nextBytes > maxBytes) break;
    kept.push(clean);
    bytes = nextBytes;
  }
  return kept.join(",");
}

function decodeCloudList(raw?: string): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

const ToyRuntimeContext = createContext<ToyRuntimeValue>({
  ready: false,
  inToy: false,
  author: null,
  authorVideos: [],
  coverFor: (_bvid, fallback) => fallback,
  unlocked: true,
  unlockSource: "preview",
  refreshFollowStatus: async () => true,
  openFollowAuthor: async () => false,
  enableAuthorBypass: () => {},
  disableAuthorBypass: () => {},
  myDevices: [],
  favorites: [],
  toggleMyDevice: () => {},
  toggleFavorite: () => {},
  cloudSynced: false,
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
  const [authorBypass, setAuthorBypass] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [relationAvailable, setRelationAvailable] = useState(false);
  const [relationChecked, setRelationChecked] = useState(false);
  const [myDevices, setMyDevices] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [cloudSynced, setCloudSynced] = useState(false);

  const cloudTimerRef = useRef<number | null>(null);
  const latestListsRef = useRef<{ devices: string[]; favs: string[] }>({ devices: [], favs: [] });
  const authorRef = useRef<AuthorProfileResp["data"] | null>(null);

  useEffect(() => {
    authorRef.current = author;
  }, [author]);

  useEffect(() => {
    const initialDevices = readLocalList(LOCAL_DEVICES_KEY);
    const initialFavs = readLocalList(LOCAL_FAVS_KEY);
    latestListsRef.current = { devices: initialDevices, favs: initialFavs };
    setMyDevices(initialDevices);
    setFavorites(initialFavs);

    try {
      const urlHasAuthor =
        window.location.search.includes("author=1") || window.location.hash.includes("author=1");
      if (urlHasAuthor) {
        window.localStorage.setItem(AUTHOR_BYPASS_KEY, "1");
        setAuthorBypass(true);
      } else if (window.localStorage.getItem(AUTHOR_BYPASS_KEY) === "1") {
        setAuthorBypass(true);
      }
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const scheduleCloudSave = useCallback((nextDevices: string[], nextFavs: string[]) => {
    latestListsRef.current = { devices: nextDevices, favs: nextFavs };
    if (cloudTimerRef.current !== null) {
      window.clearTimeout(cloudTimerRef.current);
    }
    cloudTimerRef.current = window.setTimeout(async () => {
      const toy = getToy();
      if (!toy?.setCloudStorage || !(await toySupports("setCloudStorage"))) return;
      try {
        await toy.setCloudStorage({
          [CLOUD_DEVICES_KEY]: encodeCloudList(latestListsRef.current.devices),
          [CLOUD_FAVS_KEY]: encodeCloudList(latestListsRef.current.favs),
        });
        setCloudSynced(true);
      } catch {
        // Ignore rate limit or unauthenticated cloud storage writes.
      }
    }, 1200);
  }, []);

  const refreshFollowStatus = useCallback(async (checkAuthorSelf = false) => {
    const toy = getToy();
    if (!toy?.getAuthorRelation || !(await toySupports("getAuthorRelation"))) {
      setRelationAvailable(false);
      setRelationChecked(true);
      return true;
    }
    try {
      const rel = await toy.getAuthorRelation();
      if (rel.status === "ok" && rel.data) {
        setRelationAvailable(true);
        const followed = Boolean(rel.data.isFollowing);
        setIsFollowing(followed);
        if (followed) {
          setRelationChecked(true);
          return true;
        }
        // Author cannot follow themselves; when explicitly checking, verify via user profile.
        if (checkAuthorSelf && toy.getUserProfile && (await toySupports("getUserProfile"))) {
          try {
            const user = await toy.getUserProfile();
            const currentAuthor = authorRef.current;
            const authorName = currentAuthor?.nickname || "知喵~";
            if (
              (user?.nickname && user.nickname === authorName) ||
              (user?.avatar && currentAuthor?.avatar && user.avatar === currentAuthor.avatar)
            ) {
              setAuthorBypass(true);
              try {
                window.localStorage.setItem(AUTHOR_BYPASS_KEY, "1");
              } catch {
                // Ignore storage errors.
              }
              setRelationChecked(true);
              return true;
            }
          } catch {
            // User declined profile confirmation or unavailable.
          }
        }
        setRelationChecked(true);
        return false;
      }
      // Unauthenticated or denied in real Toy still counts as not following.
      if (rel.status === "unauthorized" || rel.status === "denied") {
        setRelationAvailable(true);
        setIsFollowing(false);
        setRelationChecked(true);
        return false;
      }
      setRelationAvailable(false);
      setRelationChecked(true);
      return true;
    } catch {
      setRelationAvailable(false);
      setRelationChecked(true);
      return true;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    let off: (() => void) | undefined;
    let tries = 0;

    async function boot() {
      const toy = getToy();
      if (!toy) {
        tries += 1;
        if (tries < 40) window.setTimeout(boot, 150);
        else if (!cancelled) {
          setRelationChecked(true);
          setReady(true);
        }
        return;
      }

      if (cancelled) return;
      const hostToy =
        window.location.pathname.startsWith("/toy/") ||
        /BiliApp/i.test(navigator.userAgent) ||
        (await toySupports("getContainerState"));
      setInToy(hostToy);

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

      if (!cancelled) {
        await refreshFollowStatus();
        setReady(true);
      }

      if (toy.getCloudStorage && (await toySupports("getCloudStorage"))) {
        try {
          const data = await toy.getCloudStorage([CLOUD_DEVICES_KEY, CLOUD_FAVS_KEY]);
          if (!cancelled && data) {
            const cloudDevices = decodeCloudList(data[CLOUD_DEVICES_KEY]);
            const cloudFavs = decodeCloudList(data[CLOUD_FAVS_KEY]);
            if (cloudDevices.length > 0) {
              const merged = [...new Set([...cloudDevices, ...latestListsRef.current.devices])];
              latestListsRef.current.devices = merged;
              setMyDevices(merged);
              writeLocalList(LOCAL_DEVICES_KEY, merged);
            }
            if (cloudFavs.length > 0) {
              const merged = [...new Set([...cloudFavs, ...latestListsRef.current.favs])];
              latestListsRef.current.favs = merged;
              setFavorites(merged);
              writeLocalList(LOCAL_FAVS_KEY, merged);
            }
            setCloudSynced(true);
          }
        } catch {
          // Unauthenticated or preview mode; keep local storage state.
        }
      }
    }

    boot();

    function onVisibilityChange() {
      if (document.visibilityState === "visible") {
        void refreshFollowStatus();
      }
    }
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      cancelled = true;
      off?.();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (cloudTimerRef.current !== null) {
        window.clearTimeout(cloudTimerRef.current);
      }
    };
  }, [refreshFollowStatus]);

  const enableAuthorBypass = useCallback(() => {
    setAuthorBypass(true);
    try {
      window.localStorage.setItem(AUTHOR_BYPASS_KEY, "1");
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const disableAuthorBypass = useCallback(() => {
    setAuthorBypass(false);
    try {
      window.localStorage.removeItem(AUTHOR_BYPASS_KEY);
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const openFollowAuthor = useCallback(async () => {
    const targetMid = author?.mid ? String(author.mid) : AUTHOR_MID;
    return openBilibiliSpace(targetMid);
  }, [author]);

  const toggleMyDevice = useCallback(
    (slug: string) => {
      setMyDevices((prev) => {
        const next = prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug];
        writeLocalList(LOCAL_DEVICES_KEY, next);
        scheduleCloudSave(next, latestListsRef.current.favs);
        return next;
      });
    },
    [scheduleCloudSave],
  );

  const toggleFavorite = useCallback(
    (key: string) => {
      setFavorites((prev) => {
        const next = prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key];
        writeLocalList(LOCAL_FAVS_KEY, next);
        scheduleCloudSave(latestListsRef.current.devices, next);
        return next;
      });
    },
    [scheduleCloudSave],
  );

  const unlockSource: UnlockSource = authorBypass
    ? "author"
    : !inToy || (!relationChecked ? true : !relationAvailable)
      ? "preview"
      : isFollowing
        ? "follower"
        : "locked";

  const unlocked = unlockSource !== "locked";

  const value = useMemo<ToyRuntimeValue>(() => {
    const liveCovers = new Map(authorVideos.map((item) => [item.bvid, item.cover]));
    return {
      ready,
      inToy,
      author,
      authorVideos,
      coverFor: (bvid, fallback) => liveCovers.get(bvid) || fallback,
      unlocked,
      unlockSource,
      refreshFollowStatus,
      openFollowAuthor,
      enableAuthorBypass,
      disableAuthorBypass,
      myDevices,
      favorites,
      toggleMyDevice,
      toggleFavorite,
      cloudSynced,
    };
  }, [
    author,
    authorVideos,
    cloudSynced,
    disableAuthorBypass,
    enableAuthorBypass,
    favorites,
    inToy,
    myDevices,
    openFollowAuthor,
    ready,
    refreshFollowStatus,
    toggleFavorite,
    toggleMyDevice,
    unlockSource,
    unlocked,
  ]);

  return <ToyRuntimeContext.Provider value={value}>{children}</ToyRuntimeContext.Provider>;
}

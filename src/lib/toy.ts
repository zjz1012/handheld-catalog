export type ToyError = {
  type?: string;
  message?: string;
  code?: number;
};

export type ToyContainerState = {
  deviceType: string;
  viewport: { width: number; height: number };
  safeArea: { top: number; right: number; bottom: number; left: number };
  orientation: string;
  immersive: boolean;
  changedFields: string[];
};

export type AuthorProfileResp = {
  status: string;
  data?: {
    nickname?: string;
    avatar?: string;
    follower?: number;
    mid?: number;
  };
};

export type AuthorRangeVideo = {
  aid: number;
  bvid: string;
  title: string;
  cover: string;
  publishTime: number;
  duration: number;
};

export type AuthorVideoRange = {
  items: AuthorRangeVideo[];
  hasMore: boolean;
};

export type AuthorRelationResp = {
  status: string;
  data?: {
    isFollowing?: boolean;
    hasFanMedal?: boolean;
    isOldFan?: boolean;
    isCharging?: boolean;
  };
};

export type AuthorVideosResp = {
  items?: Array<{
    status?: string;
    aid?: number;
    bvid?: string;
    data?: {
      aid?: number;
      bvid?: string;
      title?: string;
      cover?: string;
      duration?: number;
      pubdate?: number;
      publishTime?: number;
      stat?: {
        view?: number;
        like?: number;
      };
    };
  }>;
};

export type UserProfileResp = {
  avatar?: string;
  nickname?: string;
  level?: number;
  toyOpenId?: string;
};

export type ToyApi = {
  isSupport: (ability: string) => Promise<boolean>;
  navigate: (req: { type: string; id: string; extra?: Record<string, string> }) => Promise<void>;
  share: (req: { path: string }) => Promise<void>;
  sharePicture?: (req: { url?: string; base64Data?: string }) => Promise<void>;
  saveImageToAlbum?: (req: { url?: string; base64Data?: string; hintMsg?: string }) => Promise<{ localPath: string }>;
  getQrCode: (req?: { path?: string; size?: number }) => Promise<{ base64: string; url: string }>;
  getUserProfile?: () => Promise<UserProfileResp>;
  getAuthorProfile: () => Promise<AuthorProfileResp>;
  getAuthorRelation?: () => Promise<AuthorRelationResp>;
  getAuthorVideos?: (req: { videos: Array<{ aid: number } | { bvid: string }> }) => Promise<AuthorVideosResp>;
  getAuthorVideoRange: (req?: { start?: number; end?: number }) => Promise<AuthorVideoRange>;
  getCloudStorage?: (keys?: string[]) => Promise<Record<string, string>>;
  setCloudStorage?: (items: Record<string, string>) => Promise<void>;
  removeCloudStorage?: (keys: string[]) => Promise<void>;
  getContainerState: () => Promise<ToyContainerState>;
  onContainerChange: (listener: (state: ToyContainerState) => void) => () => void;
};

declare global {
  interface Window {
    toy?: ToyApi;
  }
}

export const AUTHOR_MID = "63650";

export function getToy() {
  return typeof window === "undefined" ? undefined : window.toy;
}

export async function toySupports(ability: string) {
  const toy = getToy();
  if (!toy) return false;
  try {
    return await toy.isSupport(ability);
  } catch {
    return false;
  }
}

export function currentToyPath() {
  if (typeof window === "undefined") return "";
  if (window.location.hash.startsWith("#/")) {
    return `index.html${window.location.hash}`;
  }
  const path = window.location.pathname.replace(/^\//, "");
  return `${path}${window.location.search}`;
}

export async function openBilibiliVideo(bvid: string, fallbackUrl: string) {
  const toy = getToy();
  if (toy && (await toySupports("navigate.video"))) {
    try {
      await toy.navigate({ type: "video", id: bvid, extra: { from: "toy" } });
      return;
    } catch {
      // Fall through to the public video page when the host cannot jump.
    }
  }
  if (toy) return;
  window.open(fallbackUrl, "_blank", "noopener,noreferrer");
}

export async function openBilibiliSearch(keyword: string) {
  const toy = getToy();
  if (toy && (await toySupports("navigate.search"))) {
    try {
      await toy.navigate({ type: "search", id: keyword });
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export async function openBilibiliSpace(mid: string) {
  const toy = getToy();
  if (toy && (await toySupports("navigate.space"))) {
    try {
      await toy.navigate({ type: "space", id: mid });
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export async function openBilibiliToy(slug: string) {
  const toy = getToy();
  if (toy && (await toySupports("navigate.toy"))) {
    try {
      await toy.navigate({ type: "toy", id: slug });
      return true;
    } catch {
      return false;
    }
  }
  if (toy) return false;
  window.open(`https://www.bilibili.com/toy/${slug}/index.html`, "_blank", "noopener,noreferrer");
  return true;
}

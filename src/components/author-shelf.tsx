"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Gamepad2, Play } from "lucide-react";
import { CoverImage } from "@/components/cover-image";
import { useToyRuntime } from "@/components/toy-runtime";
import {
  AUTHOR_MID,
  getToy,
  openBilibiliSpace,
  openBilibiliToy,
  openBilibiliVideo,
  toySupports,
} from "@/lib/toy";

type OtherToyItem = {
  slug: string;
  name: string;
  tag: string;
  desc: string;
};

const OTHER_TOYS: OtherToyItem[] = [
  {
    slug: "TF0q4ZmaFbmAoyY7",
    name: "掌机玩具 Toy",
    tag: "掌机互动",
    desc: "复古掌机互动小玩具，直接在 B 站内上手把玩。",
  },
  {
    slug: "flash",
    name: "Flash 时光机",
    tag: "怀旧经典",
    desc: "重温经典 Flash 网页小游戏与动画回忆。",
  },
  {
    slug: "vIvuCUHs0z77XTkS",
    name: "Java 时光",
    tag: "功能机回忆",
    desc: "回到按键手机时代的 Java 经典游戏记忆。",
  },
  {
    slug: "zhimiao",
    name: "旧时光模拟器",
    tag: "复古桌面",
    desc: "沉浸式怀旧旧时光交互体验。",
  },
  {
    slug: "M2oGikNrvaPPHyIs",
    name: "电脑幽静",
    tag: "桌面氛围",
    desc: "轻松治愈的电脑桌面小憩空间。",
  },
  {
    slug: "Yx0hxnTqFUkkUAHe",
    name: "色彩狂魔",
    tag: "创意玩法",
    desc: "视觉与色彩挑战类趣味互动 Toy。",
  },
];

const FEATURED_BVIDS = [
  "BV1k7S7ztEsL",
  "BV1LaUpz8Ez5",
  "BV1U5kYzcEuG",
  "BV1TjCTzoERS",
  "BV1fr3E6jErQ",
  "BV19HNM6ZE25",
  "BV1GWnU6CEJ7",
  "BV1gqJ26AEuZ",
  "BV1xjxx6mEBt",
  "BV1yXCGzqEZe",
  "BV1MpCCzbEPw",
];

type FeaturedVideoInfo = {
  bvid: string;
  title: string;
  cover?: string;
  view?: number;
};

function formatViewCount(count?: number) {
  if (typeof count !== "number" || count <= 0) return "";
  if (count >= 10000) return `${(count / 10000).toFixed(1)}万播放`;
  return `${count}播放`;
}

export function AuthorShelf() {
  const { inToy, author, authorVideos } = useToyRuntime();
  const [featuredVideos, setFeaturedVideos] = useState<FeaturedVideoInfo[]>(
    FEATURED_BVIDS.map((bvid) => ({ bvid, title: `点击查看视频 · ${bvid}` })),
  );

  useEffect(() => {
    let cancelled = false;

    async function loadFeatured() {
      const rangeMap = new Map(authorVideos.map((v) => [v.bvid, v]));
      const toy = getToy();
      const fetchedMap = new Map<string, FeaturedVideoInfo>();

      if (toy?.getAuthorVideos && (await toySupports("getAuthorVideos"))) {
        try {
          const res = await toy.getAuthorVideos({
            videos: FEATURED_BVIDS.map((bvid) => ({ bvid })),
          });
          for (const item of res.items ?? []) {
            const bvid = item.bvid || item.data?.bvid;
            if (bvid && item.status === "ok" && item.data) {
              fetchedMap.set(bvid, {
                bvid,
                title: item.data.title || `点击查看视频 · ${bvid}`,
                cover: item.data.cover,
                view: item.data.stat?.view,
              });
            }
          }
        } catch {
          // Fallback to rangeMap or static bvid cards.
        }
      }

      if (cancelled) return;
      setFeaturedVideos(
        FEATURED_BVIDS.map((bvid) => {
          const exact = fetchedMap.get(bvid);
          if (exact) return exact;
          const fromRange = rangeMap.get(bvid);
          if (fromRange) {
            return {
              bvid,
              title: fromRange.title,
              cover: fromRange.cover,
            };
          }
          return { bvid, title: `点击查看视频 · ${bvid}` };
        }),
      );
    }

    loadFeatured();
    return () => {
      cancelled = true;
    };
  }, [authorVideos, inToy]);

  return (
    <div className="space-y-6">
      <section className="panel space-y-4 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {author?.avatar ? (
              <CoverImage
                src={author.avatar}
                alt={author.nickname ?? "作者头像"}
                className="size-12 rounded-full border border-primary/40 object-cover"
              />
            ) : (
              <div className="flex size-12 items-center justify-center rounded-full border border-primary/40 bg-primary/15 text-primary">
                <Gamepad2 className="size-6" />
              </div>
            )}
            <div>
              <p className="text-xs font-medium text-primary">当前 Toy 作者</p>
              <p className="text-base font-semibold text-foreground">{author?.nickname ?? "知喵~"}</p>
              {typeof author?.follower === "number" ? (
                <p className="text-xs text-muted-foreground">{author.follower} 粉丝</p>
              ) : (
                <p className="text-xs text-muted-foreground">UID {AUTHOR_MID}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-md bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            onClick={() => openBilibiliSpace(author?.mid ? String(author.mid) : AUTHOR_MID)}
          >
            打开作者空间
            <ArrowUpRight className="size-4" />
          </button>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="section-title text-lg text-foreground">我的其他 Toy 作品</h2>
          <p className="text-xs text-muted-foreground">{OTHER_TOYS.length} 个作品 · 站内直达</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {OTHER_TOYS.map((item) => (
            <button
              key={item.slug}
              type="button"
              onClick={() => openBilibiliToy(item.slug)}
              className="panel group flex flex-col justify-between gap-2 p-4 text-left transition-colors hover:border-primary/50"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-primary/15 px-2 py-0.5 text-[11px] font-medium text-primary">
                    {item.tag}
                  </span>
                  <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                </div>
                <p className="font-semibold text-foreground group-hover:text-primary">{item.name}</p>
                <p className="text-xs leading-5 text-muted-foreground">{item.desc}</p>
              </div>
              <p className="text-[11px] text-primary/80">点击进入 Toy</p>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="section-title text-lg text-foreground">代表性实测与精选视频</h2>
          <p className="text-xs text-muted-foreground">{featuredVideos.length} 条精选</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {featuredVideos.map((video) => {
            const viewLabel = formatViewCount(video.view);
            return (
              <button
                key={video.bvid}
                type="button"
                className="panel group overflow-hidden text-left transition-colors hover:border-primary/50"
                onClick={() =>
                  openBilibiliVideo(video.bvid, `https://www.bilibili.com/video/${video.bvid}/`)
                }
              >
                {video.cover ? (
                  <CoverImage
                    src={video.cover}
                    alt={video.title}
                    className="aspect-video w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-video w-full flex-col items-center justify-center gap-1.5 bg-secondary/70 text-muted-foreground">
                    <Play className="size-7 text-primary" />
                    <span className="text-xs font-mono">{video.bvid}</span>
                  </div>
                )}
                <div className="space-y-1 p-3">
                  <p className="line-clamp-2 text-sm font-medium text-foreground group-hover:text-primary">
                    {video.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {viewLabel ? `${viewLabel} · ${video.bvid}` : video.bvid}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

"use client";

import { CoverImage } from "@/components/cover-image";
import { useToyRuntime } from "@/components/toy-runtime";
import { openBilibiliSpace, openBilibiliVideo } from "@/lib/toy";

export function AuthorShelf() {
  const { inToy, author, authorVideos } = useToyRuntime();

  if (!inToy && !author) {
    return (
      <section className="panel hidden space-y-2 p-4 lg:block">
        <p className="text-sm text-primary">Toy 能力</p>
        <p className="text-sm leading-6 text-muted-foreground">
          当前是网页预览。放进 B 站 Toy 后，视频会走站内跳转，并可用作者资料、作者投稿封面、分享和本页二维码。图鉴仍然不提供下载。
        </p>
      </section>
    );
  }

  return (
    <section className="panel space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {author?.avatar ? (
            <CoverImage src={author.avatar} alt={author.nickname ?? "作者头像"} className="size-12 rounded-full object-cover" />
          ) : null}
          <div>
            <p className="text-sm text-primary">当前 Toy 作者</p>
            <p className="font-medium text-foreground">{author?.nickname ?? "作者资料暂不可用"}</p>
            {typeof author?.follower === "number" ? (
              <p className="text-xs text-muted-foreground">{author.follower} 粉丝</p>
            ) : null}
          </div>
        </div>
        {author?.mid ? (
          <button
            type="button"
            className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground"
            onClick={() => openBilibiliSpace(String(author.mid))}
          >
            打开作者空间
          </button>
        ) : null}
      </div>
      {authorVideos.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {authorVideos.map((video) => (
            <button
              key={video.bvid}
              type="button"
              className="overflow-hidden rounded-md border border-border text-left hover:border-primary/40"
              onClick={() => openBilibiliVideo(video.bvid, `https://www.bilibili.com/video/${video.bvid}/`)}
            >
              <CoverImage src={video.cover} alt={video.title} className="aspect-video w-full object-cover" />
              <p className="line-clamp-2 px-3 py-2 text-sm text-foreground">{video.title}</p>
            </button>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">作者近期投稿暂时没有返回。图鉴条目仍使用已收录的公开视频封面。</p>
      )}
    </section>
  );
}

type VideoEmbedProps = {
  bvid: string;
  title: string;
};

export function VideoEmbed({ bvid, title }: VideoEmbedProps) {
  const src = `https://player.bilibili.com/player.html?bvid=${encodeURIComponent(bvid)}&autoplay=0&danmaku=0&high_quality=1`;

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-black">
      <iframe
        title={title}
        src={src}
        className="aspect-video w-full"
        allow="fullscreen"
        allowFullScreen
        scrolling="no"
      />
    </div>
  );
}

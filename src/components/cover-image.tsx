"use client";

import { useState } from "react";

export function CoverImage({
  src,
  alt,
  className,
}: {
  src?: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return null;

  if (src.startsWith("atlas:")) {
    const [, file, colStr, rowStr, colsStr, rowsStr] = src.split(":");
    const col = Number(colStr) || 0;
    const row = Number(rowStr) || 0;
    const cols = Number(colsStr) || 8;
    const rows = Number(rowsStr) || 8;
    const posX = cols > 1 ? (col / (cols - 1)) * 100 : 0;
    const posY = rows > 1 ? (row / (rows - 1)) * 100 : 0;
    return (
      <div
        role="img"
        aria-label={alt || "游戏效果图"}
        className={className}
        style={{
          backgroundImage: `url(./atlases/${file})`,
          backgroundSize: `${cols * 100}% ${rows * 100}%`,
          backgroundPosition: `${posX}% ${posY}%`,
          backgroundRepeat: "no-repeat",
        }}
      />
    );
  }

  return (
    // External Bilibili covers are hotlinked public images.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

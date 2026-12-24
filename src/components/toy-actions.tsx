"use client";

import { useEffect, useState } from "react";
import { Bookmark, Download, Image as ImageIcon, Lock, Share2 } from "lucide-react";
import { FollowUnlockHint } from "@/components/follow-unlock-banner";
import { Button } from "@/components/ui/button";
import { useToyRuntime } from "@/components/toy-runtime";
import { currentToyPath, getToy, toySupports } from "@/lib/toy";

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
) {
  let line = "";
  let lineCount = 0;
  for (const ch of text) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + lineCount * lineHeight);
      line = ch;
      lineCount += 1;
      if (lineCount >= maxLines) return y + lineCount * lineHeight;
    } else {
      line = test;
    }
  }
  if (line && lineCount < maxLines) {
    ctx.fillText(line, x, y + lineCount * lineHeight);
    lineCount += 1;
  }
  return y + lineCount * lineHeight;
}

async function buildPosterDataUrl(opts: {
  title: string;
  subtitle?: string;
  tags?: string[];
  qrBase64?: string | null;
}) {
  const canvas = document.createElement("canvas");
  canvas.width = 750;
  canvas.height = 420;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createLinearGradient(0, 0, 750, 420);
  grad.addColorStop(0, "#121826");
  grad.addColorStop(1, "#1e293b");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 750, 420);

  ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, 714, 384);

  ctx.fillStyle = "#38bdf8";
  ctx.font = "bold 20px sans-serif";
  ctx.fillText("掌机移植与汉化公开图鉴", 44, 62);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 34px sans-serif";
  const nextY = drawWrappedText(ctx, opts.title, 44, 114, opts.qrBase64 ? 460 : 660, 44, 2);

  if (opts.subtitle) {
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "20px sans-serif";
    drawWrappedText(ctx, opts.subtitle, 44, nextY + 14, opts.qrBase64 ? 460 : 660, 28, 2);
  }

  const tags = (opts.tags ?? []).slice(0, 5);
  let tagX = 44;
  const tagY = 278;
  ctx.font = "16px sans-serif";
  for (const tag of tags) {
    const w = Math.min(ctx.measureText(tag).width + 22, 160);
    if (tagX + w > (opts.qrBase64 ? 500 : 700)) break;
    ctx.fillStyle = "rgba(56, 189, 248, 0.16)";
    ctx.fillRect(tagX, tagY, w, 30);
    ctx.fillStyle = "#7dd3fc";
    ctx.fillText(tag, tagX + 11, tagY + 21);
    tagX += w + 10;
  }

  ctx.fillStyle = "#94a3b8";
  ctx.font = "16px sans-serif";
  ctx.fillText("仅整理 B 站公开实测与汉化信息 · 不提供游戏与补丁下载", 44, 368);

  if (opts.qrBase64) {
    await new Promise<void>((resolve) => {
      const img = new window.Image();
      img.onload = () => {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(536, 112, 168, 168);
        ctx.drawImage(img, 544, 120, 152, 152);
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "14px sans-serif";
        ctx.fillText("扫码直达本条目", 570, 306);
        resolve();
      };
      img.onerror = () => resolve();
      img.src = opts.qrBase64!;
    });
  }

  return canvas.toDataURL("image/png");
}

export function ToyActions({
  path,
  title,
  subtitle,
  tags,
  favoriteKey,
}: {
  path?: string;
  title?: string;
  subtitle?: string;
  tags?: string[];
  favoriteKey?: string;
}) {
  const { inToy, unlocked, favorites, toggleFavorite } = useToyRuntime();
  const [canShare, setCanShare] = useState(false);
  const [canQr, setCanQr] = useState(false);
  const [canSaveAlbum, setCanSaveAlbum] = useState(false);
  const [canSharePicture, setCanSharePicture] = useState(false);
  const [qr, setQr] = useState<string | null>(null);
  const [poster, setPoster] = useState<string | null>(null);
  const [showLockTip, setShowLockTip] = useState(false);
  const [note, setNote] = useState("");

  const isFav = favoriteKey ? favorites.includes(favoriteKey) : false;

  useEffect(() => {
    let cancelled = false;
    async function probe() {
      if (!inToy) {
        setCanShare(false);
        setCanQr(false);
        setCanSaveAlbum(false);
        setCanSharePicture(false);
        return;
      }
      const [share, qrSupport, saveAlbum, sharePic] = await Promise.all([
        toySupports("share"),
        toySupports("getQrCode"),
        toySupports("saveImageToAlbum"),
        toySupports("sharePicture"),
      ]);
      if (!cancelled) {
        setCanShare(share);
        setCanQr(qrSupport);
        setCanSaveAlbum(saveAlbum);
        setCanSharePicture(sharePic);
      }
    }
    probe();
    return () => {
      cancelled = true;
    };
  }, [inToy]);

  async function onShare() {
    const toy = getToy();
    if (!toy) return;
    try {
      await toy.share({ path: path ?? currentToyPath() });
      setNote("已拉起分享");
    } catch {
      setNote("当前环境不能分享这个页面");
    }
  }

  async function onQr() {
    const toy = getToy();
    if (!toy) return;
    try {
      const result = await toy.getQrCode({
        path: path ?? currentToyPath(),
        size: 240,
      });
      setQr(result.base64);
      setNote("二维码只指向当前图鉴页");
    } catch {
      setQr(null);
      setNote("当前环境还不能生成 Toy 二维码");
    }
  }

  function onToggleFavorite() {
    if (!favoriteKey) return;
    if (!unlocked) {
      setShowLockTip(true);
      return;
    }
    toggleFavorite(favoriteKey);
    setNote(isFav ? "已移出收藏夹" : "已加入收藏夹（支持云同步）");
  }

  async function onGeneratePoster() {
    if (!unlocked) {
      setShowLockTip(true);
      return;
    }
    setNote("正在生成图鉴卡片...");
    let qrData: string | null = qr;
    const toy = getToy();
    if (!qrData && toy && canQr) {
      try {
        const res = await toy.getQrCode({ path: path ?? currentToyPath(), size: 220 });
        qrData = res.base64;
      } catch {
        qrData = null;
      }
    }
    const dataUrl = await buildPosterDataUrl({
      title: title || document.title || "掌机移植与汉化公开图鉴",
      subtitle,
      tags,
      qrBase64: qrData,
    });
    if (dataUrl) {
      setPoster(dataUrl);
      setNote("图鉴卡片已生成，可保存到相册或分享");
    } else {
      setNote("生成失败，请稍后重试");
    }
  }

  async function onSavePoster() {
    if (!poster) return;
    const toy = getToy();
    if (toy?.saveImageToAlbum && canSaveAlbum) {
      try {
        await toy.saveImageToAlbum({
          base64Data: poster,
          hintMsg: "需要相册权限以保存图鉴卡片",
        });
        setNote("已保存到系统相册");
        return;
      } catch {
        setNote("保存相册失败，请检查相册权限");
        return;
      }
    }
    const a = document.createElement("a");
    a.href = poster;
    a.download = `${(title || "handheld-catalog").slice(0, 24)}.png`;
    a.click();
    setNote("已触发图片下载");
  }

  async function onSharePoster() {
    if (!poster) return;
    const toy = getToy();
    if (toy?.sharePicture && canSharePicture) {
      try {
        await toy.sharePicture({ base64Data: poster });
        setNote("已拉起图片分享");
      } catch {
        setNote("当前环境暂不支持分享图片");
      }
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {favoriteKey ? (
          <Button
            type="button"
            variant={isFav ? "default" : "outline"}
            size="sm"
            onClick={onToggleFavorite}
          >
            <Bookmark className="mr-1 size-3.5" />
            {isFav ? "已收藏" : "收藏"}
            {!unlocked ? <Lock className="ml-1 size-3" /> : null}
          </Button>
        ) : null}
        {title ? (
          <Button type="button" variant="outline" size="sm" onClick={onGeneratePoster}>
            <ImageIcon className="mr-1 size-3.5" />
            生成图鉴海报
            {!unlocked ? <Lock className="ml-1 size-3" /> : null}
          </Button>
        ) : null}
        {canShare ? (
          <Button type="button" variant="outline" size="sm" onClick={onShare}>
            分享本页
          </Button>
        ) : null}
        {canQr ? (
          <Button type="button" variant="outline" size="sm" onClick={onQr}>
            生成本页二维码
          </Button>
        ) : null}
      </div>
      {showLockTip && !unlocked ? (
        <FollowUnlockHint featureName="收藏夹与图鉴海报导出" />
      ) : null}
      {poster ? (
        <div className="space-y-2 rounded-md border border-border bg-card p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={poster} alt="图鉴分享海报" className="w-full max-w-sm rounded border border-border" />
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" onClick={onSavePoster}>
              <Download className="mr-1 size-3.5" />
              {canSaveAlbum ? "保存到相册" : "下载海报"}
            </Button>
            {canSharePicture ? (
              <Button type="button" variant="outline" size="sm" onClick={onSharePoster}>
                <Share2 className="mr-1 size-3.5" />
                分享图片
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}
      {qr ? (
        // Toy QR codes are returned as PNG data URLs.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={qr} alt="当前页面二维码" className="h-36 w-36 rounded-md border border-border bg-white p-2" />
      ) : null}
      {note ? <p className="text-xs text-muted-foreground">{note}</p> : null}
    </div>
  );
}

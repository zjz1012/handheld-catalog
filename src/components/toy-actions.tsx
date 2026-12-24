"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useToyRuntime } from "@/components/toy-runtime";
import { currentToyPath, getToy, toySupports } from "@/lib/toy";

export function ToyActions({ path }: { path?: string }) {
  const { inToy } = useToyRuntime();
  const [canShare, setCanShare] = useState(false);
  const [canQr, setCanQr] = useState(false);
  const [qr, setQr] = useState<string | null>(null);
  const [note, setNote] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function probe() {
      if (!inToy) {
        setCanShare(false);
        setCanQr(false);
        return;
      }
      const share = await toySupports("share");
      const qrSupport = await toySupports("getQrCode");
      if (!cancelled) {
        setCanShare(share);
        setCanQr(qrSupport);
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

  if (!canShare && !canQr) return null;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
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
      {qr ? (
        // Toy QR codes are returned as PNG data URLs.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={qr} alt="当前页面二维码" className="h-36 w-36 rounded-md border border-border bg-white p-2" />
      ) : null}
      {note ? <p className="text-xs text-muted-foreground">{note}</p> : null}
    </div>
  );
}

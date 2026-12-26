"use client";

import { useEffect, useState } from "react";
import { HomePicker } from "@/components/home-picker";
import { readAuthorBypass, useToyRuntime } from "@/components/toy-runtime";
import { normalizeHomeConfig, type HomeConfig } from "@/data/home";
import { readLocalHomePicks } from "@/lib/home-picks-storage";
import { readCloudHomePicks, writeLocalHomePicks } from "@/lib/home-picks";
import { NotFoundView } from "@/views/not-found";
import homeConfig from "../content/home.json";

const bakedConfig = normalizeHomeConfig(homeConfig);

export function ToyPickerPage() {
  const { unlockSource } = useToyRuntime();
  const [authorReady, setAuthorReady] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const [config, setConfig] = useState<HomeConfig | null>(null);

  useEffect(() => {
    const sync = () => {
      if (unlockSource === "author" || readAuthorBypass()) {
        setAllowed(true);
        setAuthorReady(true);
        return true;
      }
      return false;
    };
    if (sync()) return;
    const timer = window.setTimeout(() => {
      if (!sync()) {
        setAllowed(false);
        setAuthorReady(true);
      }
    }, 800);
    return () => window.clearTimeout(timer);
  }, [unlockSource]);

  useEffect(() => {
    if (!allowed) return;
    let cancelled = false;
    const local = readLocalHomePicks();
    if (local) {
      setConfig(local);
      return;
    }
    setConfig(bakedConfig);
    const timer = window.setTimeout(() => {
      cancelled = true;
    }, 2500);
    void readCloudHomePicks()
      .then((cloud) => {
        if (cancelled || !cloud) return;
        writeLocalHomePicks(cloud);
        setConfig(cloud);
      })
      .catch(() => {
        // Preview or signed-out Toy keeps the baked homepage picks.
      });
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [allowed]);

  if (!authorReady) {
    return (
      <div className="panel flex min-h-[240px] items-center justify-center p-8 text-sm text-muted-foreground">
        正在确认作者身份…
      </div>
    );
  }
  if (!allowed) return <NotFoundView />;
  if (!config) {
    return (
      <div className="panel flex min-h-[240px] items-center justify-center p-8 text-sm text-muted-foreground">
        正在读取首页选题…
      </div>
    );
  }
  return <HomePicker initialConfig={config} persist="toy" bakedConfig={bakedConfig} />;
}

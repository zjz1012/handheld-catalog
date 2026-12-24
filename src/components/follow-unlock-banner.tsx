"use client";

import { useEffect, useState } from "react";
import { Lock, CheckCircle2, X, Sparkles } from "lucide-react";
import { CoverImage } from "@/components/cover-image";
import { useToyRuntime } from "@/components/toy-runtime";
import { Button } from "@/components/ui/button";

export function FollowUnlockHint({
  featureName,
  compact = false,
}: {
  featureName: string;
  compact?: boolean;
}) {
  const { unlocked, unlockSource, openFollowAuthor, refreshFollowStatus, author } = useToyRuntime();
  const [tip, setTip] = useState("");

  if (unlocked) {
    if (compact) return null;
    return (
      <div className="flex items-center gap-1.5 rounded-md bg-primary/10 px-2.5 py-1.5 text-xs text-primary">
        <CheckCircle2 className="size-3.5 shrink-0" />
        <span>
          {unlockSource === "author"
            ? "作者免认证已解锁全部进阶功能"
            : unlockSource === "follower"
              ? "已关注解锁全部进阶功能"
              : "当前环境已解锁全部进阶功能"}
        </span>
      </div>
    );
  }

  async function onFollowClick() {
    const jumped = await openFollowAuthor();
    if (jumped) {
      setTip("关注后返回本页将自动解锁");
    } else {
      setTip("请前往 UP 主主页关注后点击“刷新状态”");
    }
  }

  async function onRefreshClick() {
    const ok = await refreshFollowStatus(true);
    setTip(ok ? "已解锁！" : "暂未检测到关注状态，请确认已关注 UP 主");
  }

  return (
    <div className="space-y-2 rounded-md border border-primary/40 bg-primary/5 p-3 text-xs">
      <div className="flex items-start gap-2 text-foreground">
        <Lock className="mt-0.5 size-3.5 shrink-0 text-primary" />
        <p className="leading-5">
          关注{author?.nickname ? `「${author.nickname}」` : " UP 主"}即可免费解锁
          <span className="font-medium text-primary"> {featureName}</span>
          （基础图鉴始终免费浏览）。
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" className="h-7 px-2.5 text-xs" onClick={onFollowClick}>
          去关注解锁
        </Button>
        <Button type="button" variant="outline" size="sm" className="h-7 px-2.5 text-xs" onClick={onRefreshClick}>
          已关注，刷新状态
        </Button>
      </div>
      {tip ? <p className="text-muted-foreground">{tip}</p> : null}
    </div>
  );
}

const MODAL_DISMISSED_KEY = "handheld_catalog_follow_modal_dismissed";

export function FollowUnlockModal({ pathname }: { pathname: string }) {
  const { ready, unlocked, author, openFollowAuthor, refreshFollowStatus, enableAuthorBypass } = useToyRuntime();
  const [dismissed, setDismissed] = useState(false);
  const [tip, setTip] = useState("");
  const [avatarTaps, setAvatarTaps] = useState(0);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(MODAL_DISMISSED_KEY) === "1") {
        setDismissed(true);
      }
    } catch {
      // Ignore storage errors.
    }
  }, []);

  // Only show on non-home pages when not unlocked and not dismissed this session.
  const visible = ready && !unlocked && !dismissed && pathname !== "/";

  if (!visible) return null;

  function onClose() {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(MODAL_DISMISSED_KEY, "1");
    } catch {
      // Ignore storage errors.
    }
  }

  async function onFollowClick() {
    const jumped = await openFollowAuthor();
    if (jumped) {
      setTip("关注后返回本页将自动解锁并关闭弹窗");
    } else {
      setTip("请前往 UP 主主页关注后点击“已关注，刷新状态”");
    }
  }

  async function onRefreshClick() {
    const ok = await refreshFollowStatus(true);
    if (!ok) {
      setTip("暂未检测到关注状态，请确认已关注 UP 主");
    }
  }

  function onAvatarClick() {
    const next = avatarTaps + 1;
    if (next >= 5) {
      setAvatarTaps(0);
      enableAuthorBypass();
    } else {
      setAvatarTaps(next);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="关注解锁进阶功能"
    >
      <div className="panel relative w-full max-w-md space-y-4 border-primary/50 p-5 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="关闭弹窗"
          className="absolute right-3 top-3 rounded-md p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          <X className="size-4" />
        </button>

        <div className="flex items-center gap-3 pr-6">
          <div onClick={onAvatarClick} className="shrink-0 cursor-pointer">
            {author?.avatar ? (
              <CoverImage
                src={author.avatar}
                alt={author.nickname ?? "作者头像"}
                className="size-11 rounded-full border border-primary/40 object-cover"
              />
            ) : (
              <div className="flex size-11 items-center justify-center rounded-full bg-primary/15 text-primary">
                <Sparkles className="size-5" />
              </div>
            )}
          </div>
          <div>
            <p className="text-xs font-medium text-primary">关注免费解锁全部功能</p>
            <h2 className="text-base font-semibold text-foreground">
              关注{author?.nickname ? `「${author.nickname}」` : " UP 主"}解锁进阶图鉴
            </h2>
          </div>
        </div>

        <ul className="space-y-2 rounded-md bg-secondary/60 p-3 text-xs leading-5 text-foreground">
          <li className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
            <span>
              <strong>我的掌机云同步</strong>：勾选手头机型，一键筛选能玩的移植与汉化
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
            <span>
              <strong>进阶过滤与收藏夹</strong>：仅看已挂 B 站实测视频，收藏跨设备同步
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
            <span>
              <strong>多机型横评 &amp; 图鉴海报</strong>：同屏对比机型参数，详情页一键出图存相册
            </span>
          </li>
        </ul>

        <div className="flex flex-col gap-2">
          <Button type="button" className="w-full" onClick={onFollowClick}>
            去关注解锁
          </Button>
          <Button type="button" variant="outline" className="w-full" onClick={onRefreshClick}>
            已关注，刷新状态
          </Button>
          <button
            type="button"
            onClick={onClose}
            className="pt-1 text-center text-xs text-muted-foreground hover:text-foreground"
          >
            暂不关注，继续浏览基础图鉴
          </button>
        </div>

        {tip ? <p className="text-center text-xs text-primary">{tip}</p> : null}
      </div>
    </div>
  );
}

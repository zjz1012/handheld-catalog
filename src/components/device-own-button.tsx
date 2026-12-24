"use client";

import { useState } from "react";
import { Check, Lock, Plus } from "lucide-react";
import { FollowUnlockHint } from "@/components/follow-unlock-banner";
import { useToyRuntime } from "@/components/toy-runtime";
import { Button } from "@/components/ui/button";

export function DeviceOwnButton({ slug, name }: { slug: string; name: string }) {
  const { unlocked, myDevices, toggleMyDevice } = useToyRuntime();
  const [showLockTip, setShowLockTip] = useState(false);
  const owned = myDevices.includes(slug);

  function onClick() {
    if (!unlocked) {
      setShowLockTip(true);
      return;
    }
    toggleMyDevice(slug);
  }

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant={owned ? "default" : "outline"}
        size="sm"
        className="w-full"
        onClick={onClick}
      >
        {owned ? <Check className="mr-1.5 size-3.5" /> : <Plus className="mr-1.5 size-3.5" />}
        {owned ? `已加入我的掌机（${name}）` : "我有这台（加入我的掌机）"}
        {!unlocked ? <Lock className="ml-1.5 size-3" /> : null}
      </Button>
      {showLockTip && !unlocked ? <FollowUnlockHint featureName="我的掌机云同步" /> : null}
    </div>
  );
}

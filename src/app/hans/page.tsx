import { Suspense } from "react";
import { BrowseHans } from "@/components/browse-hans";

export const metadata = {
  title: "汉化组 · 掌机巷",
};

export default function HansPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">正在打开汉化组…</p>}>
      <BrowseHans />
    </Suspense>
  );
}

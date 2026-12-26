import { Suspense } from "react";
import { HomePicker } from "@/components/home-picker";
import { readHomeConfig } from "@/lib/home-file";

export const metadata = {
  title: "首页选题 · 掌机巷",
};

export default function PickerPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">正在打开首页选题…</p>}>
      <PickerPageContent />
    </Suspense>
  );
}

async function PickerPageContent() {
  return <HomePicker initialConfig={await readHomeConfig()} />;
}

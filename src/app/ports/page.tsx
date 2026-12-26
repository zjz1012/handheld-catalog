import { Suspense } from "react";
import { BrowsePorts } from "@/components/browse-ports";

export const metadata = {
  title: "移植区 · 掌机巷",
};

export default function PortsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">正在打开移植区…</p>}>
      <BrowsePorts />
    </Suspense>
  );
}

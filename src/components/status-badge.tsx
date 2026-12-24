import { Badge } from "@/components/ui/badge";
import type { HansStatus, PortStatus } from "@/data/catalog";

const styles: Record<PortStatus | HansStatus, string> = {
  可玩: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  需调整: "bg-amber-500/15 text-amber-200 border-amber-500/30",
  双屏适配: "bg-sky-500/15 text-sky-200 border-sky-500/30",
  待复测: "bg-zinc-500/15 text-zinc-200 border-zinc-500/30",
  已发布: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  维护中: "bg-sky-500/15 text-sky-200 border-sky-500/30",
  进行中: "bg-amber-500/15 text-amber-200 border-amber-500/30",
};

export function StatusBadge({ status }: { status: PortStatus | HansStatus }) {
  return (
    <Badge variant="outline" className={styles[status]}>
      {status}
    </Badge>
  );
}

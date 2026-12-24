import { Badge } from "@/components/ui/badge";
import type { HansStatus, PortStatus } from "@/data/catalog";

const styles: Record<PortStatus | HansStatus, string> = {
  可玩: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  需调整: "bg-orange-500/15 text-orange-200 border-orange-500/30",
  双屏适配: "bg-teal-500/15 text-teal-200 border-teal-500/30",
  待复测: "bg-stone-500/15 text-stone-200 border-stone-500/30",
  已发布: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  维护中: "bg-teal-500/15 text-teal-200 border-teal-500/30",
  进行中: "bg-orange-500/15 text-orange-200 border-orange-500/30",
};

export function StatusBadge({ status }: { status: PortStatus | HansStatus }) {
  return (
    <Badge variant="outline" className={`rounded-md ${styles[status]}`}>
      {status}
    </Badge>
  );
}

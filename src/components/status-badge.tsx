import { Badge } from "@/components/ui/badge";
import type { HansStatus, PortStatus } from "@/data/catalog";

const styles: Record<PortStatus | HansStatus, string> = {
  实测可玩: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  官方收录: "bg-sky-500/15 text-sky-200 border-sky-500/30",
  需调优: "bg-orange-500/15 text-orange-200 border-orange-500/30",
  已发布: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  更新维护: "bg-teal-500/15 text-teal-200 border-teal-500/30",
  测试中: "bg-orange-500/15 text-orange-200 border-orange-500/30",
};

export function StatusBadge({ status }: { status: PortStatus | HansStatus }) {
  return (
    <Badge variant="outline" className={`rounded-md ${styles[status]}`}>
      {status}
    </Badge>
  );
}

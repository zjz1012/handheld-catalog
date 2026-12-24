import Link from "next/link";
import type { Device } from "@/data/catalog";

type FormFactor = "dual" | "clamshell" | "vertical" | "pc" | "horizontal";

function detectFormFactor(device: Device): FormFactor {
  const s = `${device.slug} ${device.name}`.toLowerCase();
  if (device.dualScreen || s.includes("ds") || s.includes("3ds") || s.includes("thor")) {
    return "dual";
  }
  if (s.includes("-sp") || s.includes(" sp")) {
    return "clamshell";
  }
  if (
    s.includes("r36s") ||
    s.includes("miyoo") ||
    s.includes("brick") ||
    s.includes("40xx-v") ||
    s.includes("35xx-plus") ||
    s.includes("rgb30") ||
    s.includes("cubexx")
  ) {
    return "vertical";
  }
  if (device.os.includes("Windows") || device.os.includes("SteamOS")) {
    return "pc";
  }
  return "horizontal";
}

function HandheldSilhouette({ form }: { form: FormFactor }) {
  if (form === "dual") {
    return (
      <svg viewBox="0 0 120 76" className="h-16 w-28 text-primary/85" fill="none" aria-hidden="true">
        <rect x="26" y="4" width="68" height="30" rx="5" stroke="currentColor" strokeWidth="2.2" fill="currentColor" fillOpacity="0.08" />
        <rect x="33" y="9" width="54" height="20" rx="2" stroke="currentColor" strokeWidth="1.4" opacity="0.7" />
        <line x1="34" y1="38" x2="86" y2="38" stroke="currentColor" strokeWidth="2" opacity="0.45" />
        <rect x="22" y="42" width="76" height="30" rx="5" stroke="currentColor" strokeWidth="2.2" fill="currentColor" fillOpacity="0.1" />
        <rect x="41" y="47" width="38" height="20" rx="2" stroke="currentColor" strokeWidth="1.4" opacity="0.7" />
        <path d="M29 57h8M33 53v8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="88" cy="54" r="2" fill="currentColor" />
        <circle cx="92" cy="58" r="2" fill="currentColor" />
        <circle cx="84" cy="58" r="2" fill="currentColor" />
        <circle cx="88" cy="62" r="2" fill="currentColor" />
      </svg>
    );
  }
  if (form === "clamshell") {
    return (
      <svg viewBox="0 0 120 76" className="h-16 w-28 text-primary/85" fill="none" aria-hidden="true">
        <rect x="34" y="4" width="52" height="32" rx="4" stroke="currentColor" strokeWidth="2.2" fill="currentColor" fillOpacity="0.08" />
        <rect x="40" y="9" width="40" height="22" rx="2" stroke="currentColor" strokeWidth="1.4" opacity="0.75" />
        <rect x="34" y="40" width="52" height="32" rx="4" stroke="currentColor" strokeWidth="2.2" fill="currentColor" fillOpacity="0.1" />
        <path d="M43 56h10M48 51v10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="71" cy="53" r="2.3" fill="currentColor" />
        <circle cx="77" cy="58" r="2.3" fill="currentColor" />
      </svg>
    );
  }
  if (form === "vertical") {
    return (
      <svg viewBox="0 0 120 76" className="h-16 w-28 text-primary/85" fill="none" aria-hidden="true">
        <rect x="36" y="4" width="48" height="68" rx="7" stroke="currentColor" strokeWidth="2.2" fill="currentColor" fillOpacity="0.09" />
        <rect x="42" y="10" width="36" height="27" rx="2.5" stroke="currentColor" strokeWidth="1.5" opacity="0.8" />
        <path d="M44 51h10M49 46v10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="71" cy="48" r="2.2" fill="currentColor" />
        <circle cx="76" cy="52" r="2.2" fill="currentColor" />
        <circle cx="66" cy="52" r="2.2" fill="currentColor" />
        <circle cx="71" cy="56" r="2.2" fill="currentColor" />
        <line x1="55" y1="64" x2="65" y2="64" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
      </svg>
    );
  }
  if (form === "pc") {
    return (
      <svg viewBox="0 0 120 76" className="h-16 w-28 text-primary/85" fill="none" aria-hidden="true">
        <rect x="6" y="15" width="108" height="46" rx="14" stroke="currentColor" strokeWidth="2.2" fill="currentColor" fillOpacity="0.09" />
        <rect x="30" y="21" width="60" height="34" rx="3" stroke="currentColor" strokeWidth="1.5" opacity="0.8" />
        <circle cx="18" cy="33" r="4.5" stroke="currentColor" strokeWidth="1.8" />
        <path d="M14 47h8M18 43v8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="102" cy="45" r="4.5" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="102" cy="29" r="2" fill="currentColor" />
        <circle cx="106" cy="33" r="2" fill="currentColor" />
        <circle cx="98" cy="33" r="2" fill="currentColor" />
        <circle cx="102" cy="37" r="2" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 76" className="h-16 w-28 text-primary/85" fill="none" aria-hidden="true">
      <rect x="12" y="18" width="96" height="40" rx="10" stroke="currentColor" strokeWidth="2.2" fill="currentColor" fillOpacity="0.09" />
      <rect x="34" y="24" width="52" height="28" rx="2.5" stroke="currentColor" strokeWidth="1.5" opacity="0.8" />
      <path d="M19 38h10M24 33v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="96" cy="34" r="2" fill="currentColor" />
      <circle cx="100" cy="38" r="2" fill="currentColor" />
      <circle cx="92" cy="38" r="2" fill="currentColor" />
      <circle cx="96" cy="42" r="2" fill="currentColor" />
    </svg>
  );
}

const formLabels: Record<FormFactor, string> = {
  dual: "双屏形态",
  clamshell: "翻盖形态",
  vertical: "竖版掌机",
  pc: "PC 掌机",
  horizontal: "横版掌机",
};

export function DeviceCard({ device }: { device: Device }) {
  const form = detectFormFactor(device);
  return (
    <Link
      href={`/devices/${device.slug}`}
      className="panel group flex flex-col overflow-hidden transition-colors hover:border-primary/50"
    >
      <div className="relative flex aspect-[16/9] flex-col items-center justify-center bg-gradient-to-br from-secondary/90 via-card to-background px-4">
        <span className="absolute left-2.5 top-2.5 rounded bg-background/80 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
          {device.brand}
        </span>
        <span className="absolute right-2.5 top-2.5 rounded bg-primary/15 px-2 py-0.5 text-[11px] font-medium text-primary">
          {formLabels[form]}
        </span>
        <HandheldSilhouette form={form} />
        <p className="mt-1.5 max-w-full truncate text-[11px] text-muted-foreground">
          {device.chip}
        </p>
      </div>
      <div className="space-y-1 p-3">
        <p className="truncate font-semibold text-foreground group-hover:text-primary">{device.name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {device.os.join(" / ")} · {device.dualScreen ? "双屏" : "单屏"}
        </p>
      </div>
    </Link>
  );
}

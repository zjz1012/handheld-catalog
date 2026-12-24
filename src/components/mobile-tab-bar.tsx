"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "首页" },
  { href: "/ports", label: "移植区" },
  { href: "/hans", label: "汉化组" },
  { href: "/devices", label: "机型库" },
  { href: "/author", label: "作者" },
];

export function MobileTabBar() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-primary/40 bg-[var(--store-header)]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      aria-label="手机导航"
    >
      <div className="mx-auto grid max-w-[1200px] grid-cols-5">
        {tabs.map((tab) => {
          const active =
            tab.href === "/"
              ? pathname === "/"
              : pathname === tab.href || pathname.startsWith(`${tab.href}/`) || (tab.href === "/hans" && pathname.startsWith("/groups/"));
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex min-h-12 items-center justify-center px-1 text-sm ${
                active ? "font-medium text-primary" : "text-muted-foreground"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { MobileTabBar } from "@/components/mobile-tab-bar";
import { ToyHeaderBadge } from "@/components/toy-header-badge";
import { Input } from "@/components/ui/input";

const nav = [
  { href: "/", label: "商店首页" },
  { href: "/ports", label: "移植区" },
  { href: "/hans", label: "汉化组" },
  { href: "/devices", label: "机型库" },
];

export function StoreHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState("");

  function onSearch(event: FormEvent) {
    event.preventDefault();
    const q = query.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  }

  return (
    <>
      <header className="sticky top-0 z-20 border-b-2 border-primary/70 bg-[var(--store-header)]/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-2 px-3 py-2 lg:flex-row lg:items-center lg:justify-between lg:gap-4 lg:px-4 lg:py-3">
          <div className="flex min-w-0 items-center gap-2 lg:gap-4">
            <Link
              href="/"
              className="flex shrink-0 items-center gap-2 text-base font-semibold tracking-wide text-foreground lg:text-lg"
            >
              <span className="inline-flex h-7 w-10 items-center justify-center rounded-[0.35rem] border-2 border-primary bg-primary/15 text-[0.65rem] font-bold text-primary">
                屏
              </span>
              掌机移植图鉴
            </Link>
            <span className="hidden lg:inline-flex">
              <ToyHeaderBadge />
            </span>
            <nav className="hidden flex-wrap gap-1 text-sm lg:flex">
              {nav.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded-md px-3 py-1.5 ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
          <form onSubmit={onSearch} className="flex w-full gap-2 lg:max-w-sm lg:flex-none">
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索移植、汉化、机型或视频"
              aria-label="搜索商店"
              className="h-10 rounded-md border-input bg-secondary/60 text-foreground placeholder:text-muted-foreground lg:h-9"
            />
            <button
              type="submit"
              className="h-10 shrink-0 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 active:translate-y-px lg:h-9"
            >
              搜索
            </button>
          </form>
        </div>
      </header>
      <MobileTabBar />
    </>
  );
}

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";
import { Gamepad2, Search, X } from "lucide-react";
import { MobileTabBar } from "@/components/mobile-tab-bar";
import { ToyHeaderBadge } from "@/components/toy-header-badge";
import { useToyRuntime } from "@/components/toy-runtime";
import { Input } from "@/components/ui/input";

const nav = [
  { href: "/", label: "商店首页" },
  { href: "/games", label: "按类型逛" },
  { href: "/ports", label: "移植区" },
  { href: "/hans", label: "汉化组" },
  { href: "/devices", label: "机型库" },
  { href: "/author", label: "作者" },
];

export function StoreHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { unlockSource, enableAuthorBypass, disableAuthorBypass } = useToyRuntime();
  const [query, setQuery] = useState("");
  const [searchState, setSearchState] = useState({ path: pathname, open: false });
  const [authorTapMsg, setAuthorTapMsg] = useState("");
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);
  const searchOpen = searchState.path === pathname && searchState.open;
  const inputRef = useRef<HTMLInputElement>(null);

  function onLogoBadgeClick(event: React.MouseEvent) {
    tapCountRef.current += 1;
    if (tapCountRef.current > 1) {
      event.preventDefault();
      event.stopPropagation();
    }
    if (tapTimerRef.current !== null) window.clearTimeout(tapTimerRef.current);
    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 1500);
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      if (unlockSource === "author") {
        disableAuthorBypass();
        setAuthorTapMsg("已关闭作者免认证模式");
      } else {
        enableAuthorBypass();
        setAuthorTapMsg("已开启作者免认证模式");
      }
      window.setTimeout(() => setAuthorTapMsg(""), 2500);
    }
  }

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  function setSearchOpen(open: boolean) {
    setSearchState({ path: pathname, open });
  }

  function onSearch(event: FormEvent) {
    event.preventDefault();
    const q = query.trim();
    setSearchOpen(false);
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  }

  return (
    <>
      <header className="sticky top-0 z-20 border-b-2 border-primary/70 bg-[var(--store-header)]/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-2 px-3 py-2 lg:flex-row lg:items-center lg:justify-between lg:gap-4 lg:px-4 lg:py-3">
          <div className="flex min-w-0 items-center justify-between gap-2 lg:justify-start lg:gap-4">
            <div className="flex min-w-0 items-center gap-2 lg:gap-4">
              <Link
                href="/"
                className="flex shrink-0 items-center gap-2 text-base font-semibold tracking-wide text-foreground lg:text-lg"
              >
                <span
                  onClick={onLogoBadgeClick}
                  title="掌机巷"
                  className="inline-flex size-8 items-center justify-center rounded-lg border border-primary/60 bg-primary/15 text-primary"
                >
                  <Gamepad2 className="size-4.5" />
                </span>
                掌机巷
              </Link>
              {authorTapMsg ? (
                <span className="rounded bg-primary/15 px-2 py-0.5 text-xs text-primary">{authorTapMsg}</span>
              ) : null}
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
            <button
              type="button"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-border bg-card text-foreground lg:hidden"
              aria-expanded={searchOpen}
              aria-controls="mobile-store-search"
              aria-label={searchOpen ? "收起搜索" : "打开搜索"}
              onClick={() => setSearchOpen(!searchOpen)}
            >
              {searchOpen ? <X className="size-5" /> : <Search className="size-5" />}
            </button>
          </div>
          <form
            id="mobile-store-search"
            onSubmit={onSearch}
            className={`w-full gap-2 lg:flex lg:max-w-sm lg:flex-none ${searchOpen ? "flex" : "hidden"}`}
          >
            <Input
              ref={inputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") setSearchOpen(false);
              }}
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

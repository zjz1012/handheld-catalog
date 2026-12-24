"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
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
    <header className="bg-[#171a21]">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/" className="text-lg font-semibold tracking-wide text-white">
            掌机移植图鉴
          </Link>
          <nav className="flex flex-wrap gap-1 text-sm">
            {nav.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-1.5 ${
                    active ? "bg-[#2a475e] text-white" : "text-[#c7d5e0] hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <form onSubmit={onSearch} className="flex w-full max-w-sm gap-2">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索移植、汉化、机型或视频"
            aria-label="搜索商店"
            className="rounded-sm border-[#316282] bg-[#316282]/40 text-white placeholder:text-[#c7d5e0]/70"
          />
          <button
            type="submit"
            className="h-8 shrink-0 bg-[#66c0f4] px-3 text-sm font-medium text-[#0e1a27] hover:bg-[#8ed0f6]"
          >
            搜索
          </button>
        </form>
      </div>
    </header>
  );
}

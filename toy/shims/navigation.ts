import { useEffect, useState } from "react";

function readHash() {
  const raw = window.location.hash.replace(/^#/, "") || "/";
  const [pathPart, queryPart = ""] = raw.split("?");
  const pathname = pathPart.startsWith("/") ? pathPart : `/${pathPart}`;
  return { pathname, search: queryPart };
}

function subscribe(listener: () => void) {
  window.addEventListener("hashchange", listener);
  window.addEventListener("popstate", listener);
  return () => {
    window.removeEventListener("hashchange", listener);
    window.removeEventListener("popstate", listener);
  };
}

export function usePathname() {
  const [pathname, setPathname] = useState(() =>
    typeof window === "undefined" ? "/" : readHash().pathname,
  );

  useEffect(() => subscribe(() => setPathname(readHash().pathname)), []);
  return pathname;
}

export function useSearchParams() {
  const [search, setSearch] = useState(() =>
    typeof window === "undefined" ? "" : readHash().search,
  );

  useEffect(() => subscribe(() => setSearch(readHash().search)), []);
  return new URLSearchParams(search);
}

export function useRouter() {
  return {
    push(href: string) {
      const next = href.startsWith("#") ? href : `#${href.startsWith("/") ? href : `/${href}`}`;
      if (window.location.hash !== next) window.location.hash = next;
    },
    replace(href: string) {
      const next = href.startsWith("#") ? href : `#${href.startsWith("/") ? href : `/${href}`}`;
      const url = `${window.location.pathname}${window.location.search}${next}`;
      window.history.replaceState(null, "", url);
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    },
  };
}

export function notFound(): never {
  throw new Error("not found");
}

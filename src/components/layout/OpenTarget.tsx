"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** A link to a closed part of a page opens that part, whether it comes from this page, another one or the address bar. */
export function OpenTarget() {
  const pathname = usePathname();
  useEffect(() => {
    const show = () => {
      const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (!target) return;
      let closed = false;
      for (let part: Element | null = target; part; part = part.parentElement) {
        if (part instanceof HTMLDetailsElement && !part.open) { part.open = true; closed = true; }
      }
      if (closed) target.scrollIntoView({ block: "start" });
    };
    // The same link again changes nothing in the address, so clicks are watched too.
    const click = (event: MouseEvent) => {
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>("a[href*='#']");
      if (link && link.pathname === location.pathname) setTimeout(show);
    };
    show();
    window.addEventListener("hashchange", show);
    document.addEventListener("click", click);
    return () => { window.removeEventListener("hashchange", show); document.removeEventListener("click", click); };
  }, [pathname]);
  return null;
}

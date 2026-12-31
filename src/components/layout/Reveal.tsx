"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Plays the one-time reveal on parts marked data-r as they scroll in, and counts up
 * numbers marked data-count. Without script, or with reduced motion, everything
 * simply shows in its finished state.
 */
export function Reveal() {
  const pathname = usePathname();
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const root = document.documentElement;
    const format = new Intl.NumberFormat("en-PH");
    // Numbers still counting, with what they end on.
    const counting = new Map<HTMLElement, string>();
    const count = (el: HTMLElement) => {
      const end = Number(el.dataset.count);
      if (!Number.isFinite(end)) return;
      const text = el.textContent ?? "";
      const before = text.match(/^[^0-9]*/)?.[0] ?? "";
      const after = text.match(/[^0-9]*$/)?.[0] ?? "";
      const start = performance.now();
      counting.set(el, text);
      const step = (now: number) => {
        if (!counting.has(el)) return;
        const t = Math.min(1, (now - start) / 1100);
        el.textContent = before + format.format(Math.round(end * (1 - Math.pow(1 - t, 3)))) + after;
        if (t < 1) requestAnimationFrame(step);
        else { counting.delete(el); el.textContent = text; }
      };
      requestAnimationFrame(step);
    };
    const parts = [...document.querySelectorAll<HTMLElement>("[data-r]:not(.in)")];
    // Parts already on screen show at once, so nothing blinks after the first paint.
    const io = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      entry.target.querySelectorAll<HTMLElement>("[data-count]").forEach(count);
      io.unobserve(entry.target);
    }), { rootMargin: "0px 0px -12% 0px" });
    parts.forEach((part) => io.observe(part));
    root.classList.add("anim");
    // Paper gets every part finished, and never a number caught halfway.
    const finish = () => {
      io.disconnect();
      counting.forEach((text, el) => { el.textContent = text; });
      counting.clear();
      root.classList.remove("anim");
    };
    // Rows that are closed on screen are opened for paper, then closed again.
    let opened: HTMLDetailsElement[] = [];
    const print = () => { finish(); opened = [...document.querySelectorAll<HTMLDetailsElement>("details.fold:not([open])")]; opened.forEach((row) => { row.open = true; }); };
    const after = () => opened.forEach((row) => { row.open = false; });
    window.addEventListener("beforeprint", print);
    window.addEventListener("afterprint", after);
    return () => { finish(); window.removeEventListener("beforeprint", print); window.removeEventListener("afterprint", after); };
  }, [pathname]);
  return null;
}

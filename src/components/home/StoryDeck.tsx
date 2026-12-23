"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import gsap from "gsap";

export interface Story { key: string; ask: string; title: ReactNode; note: string; link: string; href: string; look: "river" | "ink" | "light" | "forest"; scene: ReactNode }

/** Room to hold a whole slide under the header, and a reader who has not asked for less motion. pages.css uses the same query. */
const HOLD = "(min-width: 1025px) and (min-height: 620px) and (prefers-reduced-motion: no-preference) and (scripting: enabled)";

/** Each slide rests for a moment before the next one moves in. */
function settle(progress: number) {
  const whole = Math.floor(progress), part = Math.min(1, Math.max(0, (progress - whole - 0.22) / 0.56));
  return whole + part * part * (3 - 2 * part);
}

/**
 * One question a resident might ask, one answer, one picture, then the next.
 * On a computer the slides stay in place while the page scrolls, and scrolling
 * down moves them to the right. Everywhere else it is a plain sideways list
 * that scrolls and snaps, so swiping, the arrow keys and a page without
 * scripts all work.
 */
export function StoryDeck({ stories, copy }: { stories: Story[]; copy: { title: string; previous: string; next: string; list: string } }) {
  const [current, setCurrent] = useState(0);
  const [held, setHeld] = useState(false);
  const room = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const asks = useRef<HTMLDivElement>(null);
  const last = stories.length - 1;

  const left = useCallback((index: number) => {
    const node = track.current;
    const slide = node?.children[index] as HTMLElement | undefined;
    return node && slide ? slide.offsetLeft - (node.children[0] as HTMLElement).offsetLeft : 0;
  }, []);

  useEffect(() => {
    const query = window.matchMedia(HOLD);
    const update = () => setHeld(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // Held in place: the page's own scroll decides which slide shows.
  useEffect(() => {
    const box = room.current, node = track.current;
    if (!held || !box || !node) return;
    const glide = gsap.quickTo(node, "scrollLeft", { duration: 0.45, ease: "power3.out" });
    const read = () => {
      const travel = box.offsetHeight - (box.firstElementChild as HTMLElement).offsetHeight;
      const top = parseFloat(getComputedStyle(box.firstElementChild!).top) || 0;
      const progress = Math.min(1, Math.max(0, (top - box.getBoundingClientRect().top) / travel)) * last;
      const spot = settle(progress), whole = Math.min(last - 1, Math.floor(spot));
      glide(left(whole) + (left(whole + 1) - left(whole)) * (spot - whole));
      setCurrent(Math.round(spot));
      asks.current?.style.setProperty("--done", String(progress / last));
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => { window.removeEventListener("scroll", read); window.removeEventListener("resize", read); gsap.killTweensOf(node); };
  }, [held, last, left]);

  // Swiped: whichever slide fills the track is the current one.
  useEffect(() => {
    const node = track.current;
    if (held || !node) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) setCurrent([...node.children].indexOf(entry.target));
      }),
      { root: node, threshold: 0.6 },
    );
    [...node.children].forEach((child) => observer.observe(child));
    return () => observer.disconnect();
  }, [held, stories.length]);

  function go(index: number) {
    const box = room.current, node = track.current;
    if (!box || !node) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (held) {
      const pin = box.firstElementChild as HTMLElement;
      const travel = box.offsetHeight - pin.offsetHeight;
      const start = window.scrollY + box.getBoundingClientRect().top - (parseFloat(getComputedStyle(pin).top) || 0);
      window.scrollTo({ top: start + (travel * index) / last, behavior: "smooth" });
    } else node.scrollTo({ left: left(index), behavior: calm ? "auto" : "smooth" });
  }

  return (
    <div className="deck-room" ref={room} style={{ "--slides": last } as CSSProperties}>
      <div className="deck">
        <div className="deck-side">
          <h2>{copy.title}</h2>
          <div className="deck-asks" role="group" aria-label={copy.list} ref={asks}>
            {stories.map((story, index) => (
              <button type="button" key={story.key} aria-current={index === current ? "true" : undefined} onClick={() => go(index)}><span>{story.ask}</span></button>
            ))}
          </div>
          {!held && (
            <div className="deck-steps">
              <button type="button" className="icon-btn" aria-label={copy.previous} disabled={current === 0} onClick={() => go(current - 1)}><i className="bi bi-arrow-left" aria-hidden="true" /></button>
              <button type="button" className="icon-btn" aria-label={copy.next} disabled={current === last} onClick={() => go(current + 1)}><i className="bi bi-arrow-right" aria-hidden="true" /></button>
            </div>
          )}
        </div>
        <ul
          className="deck-track"
          ref={track}
          onWheel={(event) => { if (held && Math.abs(event.deltaX) > Math.abs(event.deltaY)) window.scrollBy(0, event.deltaX); }}
          onFocus={(event) => {
            if (!held) return;
            const index = [...event.currentTarget.children].findIndex((child) => child.contains(event.target));
            if (index >= 0 && index !== current) go(index);
          }}
        >
          {stories.map((story) => (
            <li key={story.key} className={`story story--${story.look}`}>
              <h3>{story.title}</h3>
              <div className="story-scene">{story.scene}</div>
              <div className="story-foot">
                <p>{story.note}</p>
                <Link className="text-link" href={story.href}>{story.link} <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

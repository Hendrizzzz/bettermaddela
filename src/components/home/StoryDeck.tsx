"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";

export interface Story { key: string; ask: string; title: ReactNode; note: string; link: string; href: string; look: "river" | "ink" | "light" | "forest"; scene: ReactNode }

/**
 * One question a resident might ask, one answer, one picture, then the next.
 * It is a plain sideways list that scrolls and snaps, so swiping, the arrow
 * keys and a page without scripts all work. The buttons are shortcuts.
 */
export function StoryDeck({ stories, copy }: { stories: Story[]; copy: { title: string; previous: string; next: string; list: string } }) {
  const [current, setCurrent] = useState(0);
  const track = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const node = track.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) setCurrent([...node.children].indexOf(entry.target));
      }),
      { root: node, threshold: 0.6 },
    );
    [...node.children].forEach((child) => observer.observe(child));
    return () => observer.disconnect();
  }, [stories.length]);

  function go(index: number) {
    const node = track.current;
    const slide = node?.children[index] as HTMLElement | undefined;
    if (!node || !slide) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollTo({ left: slide.offsetLeft - (node.children[0] as HTMLElement).offsetLeft, behavior: calm ? "auto" : "smooth" });
  }

  return (
    <div className="deck">
      <div className="deck-side">
        <h2>{copy.title}</h2>
        <div className="deck-asks" role="group" aria-label={copy.list}>
          {stories.map((story, index) => (
            <button type="button" key={story.key} aria-current={index === current ? "true" : undefined} onClick={() => go(index)}><span>{story.ask}</span></button>
          ))}
        </div>
        <div className="deck-steps">
          <button type="button" className="icon-btn" aria-label={copy.previous} disabled={current === 0} onClick={() => go(current - 1)}><i className="bi bi-arrow-left" aria-hidden="true" /></button>
          <button type="button" className="icon-btn" aria-label={copy.next} disabled={current === stories.length - 1} onClick={() => go(current + 1)}><i className="bi bi-arrow-right" aria-hidden="true" /></button>
        </div>
      </div>
      <ul className="deck-track" ref={track}>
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
  );
}

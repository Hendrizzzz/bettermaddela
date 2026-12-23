"use client";

import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Crowd, type CrowdGroup, type Shape } from "@/components/viz/Crowd";

export interface HundredQuestion {
  key: string;
  ask: string;
  answer: string;
  /** The year of the count, for the plain list. */
  when: string;
  note: string;
  shape: Shape;
  groups: CrowdGroup[];
}

/**
 * The same hundred people, or homes, regroup to answer each question. Every
 * mark walks from where it stood, so the eye keeps hold of the whole.
 */
export function Hundred({ questions }: { questions: HundredQuestion[] }) {
  const [current, setCurrent] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const before = useRef<Map<string, DOMRect> | null>(null);
  const question = questions[current];
  const marks = () => [...(stage.current?.querySelectorAll<HTMLElement>("[data-mark]") ?? [])];

  function show(next: number) {
    if (next === current) return;
    before.current = new Map(marks().map((mark) => [mark.dataset.mark!, mark.getBoundingClientRect()]));
    setCurrent(next);
  }

  useLayoutEffect(() => {
    const old = before.current;
    before.current = null;
    if (!old || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const moving = marks();
    const after = moving.map((mark) => mark.getBoundingClientRect());
    const tween = gsap.fromTo(
      moving,
      {
        x: (index: number, mark: HTMLElement) => (old.get(mark.dataset.mark!)?.left ?? after[index].left) - after[index].left,
        y: (index: number, mark: HTMLElement) => (old.get(mark.dataset.mark!)?.top ?? after[index].top) - after[index].top,
      },
      { x: 0, y: 0, duration: 0.7, ease: "power3.inOut", stagger: { amount: 0.25 }, clearProps: "transform" },
    );
    return () => { tween.kill(); gsap.set(moving, { clearProps: "transform" }); };
  }, [current]);

  return (
    <div className="hundred">
      <div className="asks" role="group" aria-label="Pick a question">
        {questions.map((entry, index) => (
          <button type="button" key={entry.key} aria-pressed={index === current} onClick={() => show(index)}>{entry.ask}</button>
        ))}
      </div>
      <div className="hundred-answer" aria-live="polite">
        <h3>{question.answer}</h3>
        <p>{question.note}</p>
      </div>
      <div ref={stage}>
        <Crowd shape={question.shape} groups={question.groups} label={`Out of 100: ${question.groups.map((group) => `${group.count} ${group.label}`).join("; ")}.`} />
      </div>
    </div>
  );
}

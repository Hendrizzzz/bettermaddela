"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * Words that change with the calendar. Shows `before` until `from`, then `children` up to and including `date`, then `after`.
 * Leave `from` out when the words are true already. Dates are YYYY-MM-DD in Manila time.
 * The reader's own browser checks the day, so a page that nobody rebuilt still stops claiming an old fact.
 */
export function Until({ from, date, before = null, children, after = null }: {
  from?: string;
  date: string;
  before?: ReactNode;
  children: ReactNode;
  after?: ReactNode;
}) {
  const [phase, setPhase] = useState<"before" | "during" | "after">(from ? "before" : "during");
  useEffect(() => {
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(new Date());
    setPhase(today > date ? "after" : from && today < from ? "before" : "during");
  }, [from, date]);
  return phase === "after" ? after : phase === "before" ? before : children;
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { readStored, writeStored } from "@/lib/storage";

const KEY = "bettermaddela_barangay";

/** The barangay chosen last time, kept only in this browser. Starts empty so the first paint matches the static page. */
export function useMyBarangay(known: readonly string[]) {
  const [slug, setSlug] = useState("");
  const [saved, setSaved] = useState(false);
  const all = known.join();

  useEffect(() => {
    const kept = readStored(KEY);
    if (kept && all.split(",").includes(kept)) {
      setSlug(kept);
      setSaved(true);
    }
  }, [all]);

  const choose = useCallback((next: string) => {
    setSlug(next);
    setSaved(next !== "");
    writeStored(KEY, next || null);
  }, []);

  return { slug, saved, choose };
}

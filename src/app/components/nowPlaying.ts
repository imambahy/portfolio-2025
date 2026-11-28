"use client";
import { useEffect, useState } from "react";

// What's playing on the site right now (the festival's song, or a record in the studio), so the
// header can show its small "now playing" mark. Players announce; the header listens.

let current: string | null = null;
const EVENT = "rj:nowplaying";

/** Tell the site a song started (its label) or stopped (null). */
export function announce(label: string | null) {
  if (label === current) return;
  current = label;
  window.dispatchEvent(new CustomEvent<string | null>(EVENT, { detail: label }));
}

/** The label of what's playing, or null. */
export function useNowPlaying() {
  const [label, setLabel] = useState<string | null>(null);
  useEffect(() => {
    setLabel(current);
    const on = (e: Event) => setLabel((e as CustomEvent<string | null>).detail);
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  return label;
}

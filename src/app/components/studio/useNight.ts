"use client";
import { useEffect, useState } from "react";

/** True in Negative mode (the header's toggle sets data-theme="negative" on <html>): the studio
 * turns to night, its lamps a dim yellow. */
export function useNight() {
  const [night, setNight] = useState(false);
  useEffect(() => {
    const el = document.documentElement;
    const read = () => setNight(el.dataset.theme === "negative");
    read();
    const watch = new MutationObserver(read);
    watch.observe(el, { attributes: true, attributeFilter: ["data-theme"] });
    return () => watch.disconnect();
  }, []);
  return night;
}

"use client";
import { useEffect, useState } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { useNowPlaying } from "./nowPlaying";

// registered here too: the header also lives on pages without the home sections (e.g. /studio)
gsap.registerPlugin(ScrollTrigger);

// Section anchors on the home page, plus the studio, which is a page of its own. The labels speak
// music (Live is the festival, Booking the contact) and stay plain enough for anyone.
const LINKS = [
  { label: "Stack", href: "#stack" },
  { label: "Live", href: "#festival" },
  { label: "Studio", href: "/studio" },
  { label: "Booking", href: "#contact" },
];

const wibTime = () =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit" }).format(new Date());

// The header's middle and right columns: section links (comma-separated, like a printed index) and a
// live WIB clock. Links glide there through ScrollSmoother when it is running.
export function HeaderLinks() {
  const go = (href: string) => (e: React.MouseEvent) => {
    if (!href.startsWith("#")) return; // a page: plain navigation
    const el = document.querySelector<HTMLElement>(href);
    const smoother = ScrollSmoother.get();
    if (!el || !smoother) return; // plain anchor jump (other pages, reduced motion)
    e.preventDefault();
    smoother.scrollTo(el, true, "top top");
  };
  return (
    <nav aria-label="Sections" className="site-header__links">
      {LINKS.map((l, i) => (
        <span key={l.href}>
          <a href={l.href.startsWith("#") ? `/${l.href}` : l.href} onClick={go(l.href)}>
            {l.label}
          </a>
          {i < LINKS.length - 1 ? ", " : ""}
        </span>
      ))}
    </nav>
  );
}

/** Tucks the header away while scrolling down the page and brings it back on any scroll up. */
export function HeaderAutoHide() {
  useEffect(() => {
    const header = document.querySelector<HTMLElement>(".site-header");
    if (!header) return;
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => header.classList.toggle("is-hidden", self.direction === 1 && self.scroll() > 160),
    });
    return () => {
      st.kill();
      header.classList.remove("is-hidden");
    };
  }, []);
  return null;
}

/** Three bouncing bars beside the clock while a song plays anywhere on the site. */
export function HeaderNowPlaying() {
  const label = useNowPlaying();
  if (!label) return null;
  return (
    <span className="site-header__playing" title={`Now playing: ${label}`}>
      <span className="rec-eq" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span className="sr-only">Now playing: {label}</span>
    </span>
  );
}

export function HeaderClock() {
  // client only, so server and browser markup match
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    setTime(wibTime());
    const id = window.setInterval(() => setTime(wibTime()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className="site-header__clock" aria-label="Local time, WIB">
      WIB {time ?? "--:--"} <span className="site-header__dot" aria-hidden="true" />
    </span>
  );
}

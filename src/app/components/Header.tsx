"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ScrollSmoother } from "@/lib/gsap";
import { THEME_STORAGE_KEY } from "../theme";

const LINKS = [
  { label: "Studio", href: "#studio" },
  { label: "Stack", href: "#stack" },
  { label: "Exhibition", href: "#exhibition" },
  { label: "Stage", href: "#stage" },
  { label: "Contact", href: "#contact" },
];

const wib = () => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit" }).format(new Date());

// The header: name, section links (gliding there through ScrollSmoother), the WIB clock and the
// Negative-mode toggle. It tucks away while scrolling down and comes back on scroll up.
export default function Header() {
  const ref = useRef<HTMLElement>(null);
  const [time, setTime] = useState("");
  const [negative, setNegative] = useState(false);

  useEffect(() => {
    setNegative(document.documentElement.dataset.theme === "negative");
    const tick = () => setTime(wib());
    tick();
    const id = window.setInterval(tick, 15000);
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      ref.current?.classList.toggle("is-hidden", y > last && y > 120);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearInterval(id);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const go = (href: string) => (e: React.MouseEvent) => {
    const el = document.querySelector<HTMLElement>(href);
    const smoother = ScrollSmoother.get();
    if (!el || !smoother) return;
    e.preventDefault();
    smoother.scrollTo(el, true, "top top");
  };

  const toggle = () => {
    const next = !negative;
    const apply = () => {
      if (next) document.documentElement.dataset.theme = "negative";
      else delete document.documentElement.dataset.theme;
      setNegative(next);
    };
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next ? "negative" : "positive");
    } catch {}
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && document.startViewTransition) document.startViewTransition(apply);
    else apply();
  };

  return (
    <header ref={ref} className="header">
      <Link href="/" className="header__name">
        Hipo
      </Link>
      <nav className="header__links label" aria-label="Sections">
        {LINKS.map((l) => (
          <a key={l.href} href={`/${l.href}`} onClick={go(l.href)}>
            {l.label}
          </a>
        ))}
      </nav>
      <div className="header__right">
        <span className="header__clock label" aria-label="Local time in WIB">
          WIB {time}
        </span>
        <button type="button" className="toggle" onClick={toggle} aria-pressed={negative} aria-label="Negative mode" title={negative ? "Switch to positive" : "Switch to negative"}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="12" cy="12" r="8.5" />
            <path d="M12 3.5a8.5 8.5 0 0 1 0 17Z" fill="currentColor" />
          </svg>
        </button>
      </div>
    </header>
  );
}

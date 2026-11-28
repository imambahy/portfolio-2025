"use client";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

// Eases wheel/trackpad scrolling so the scrubbed moments (the hero's re-composition, the reveals) glide instead of
// jumping one wheel notch at a time. Touch keeps native scrolling; reduced motion turns it off.
// Created in a layout effect so it exists before the sections' ScrollTriggers (their effects run later).
export default function SmoothScroll({ children }: { children: ReactNode }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const smoother = ScrollSmoother.create({
      wrapper: wrapperRef.current!,
      content: contentRef.current!,
      smooth: 1.2, // seconds to catch up with the native scroll position
      smoothTouch: false,
      effects: false,
    });
    // Arriving with a hash (e.g. "/#festival" from a shared link): jump there after ScrollTrigger has
    // refreshed, i.e. once the pinned scenes have added their scroll length; measuring any earlier
    // lands thousands of pixels short. Only for the first moments after arriving.
    const target = window.location.hash ? document.querySelector(window.location.hash) : null;
    const jump = () => {
      if (target) smoother.scrollTo(target, false, "top top");
    };
    if (target) ScrollTrigger.addEventListener("refresh", jump);
    const stopJumping = window.setTimeout(() => ScrollTrigger.removeEventListener("refresh", jump), 1500);
    const refreshSoon = window.setTimeout(() => ScrollTrigger.refresh(), 0);
    return () => {
      window.clearTimeout(stopJumping);
      window.clearTimeout(refreshSoon);
      ScrollTrigger.removeEventListener("refresh", jump);
      smoother.kill();
    };
  }, []);

  return (
    <div ref={wrapperRef} id="smooth-wrapper">
      <div ref={contentRef} id="smooth-content">
        {children}
      </div>
    </div>
  );
}

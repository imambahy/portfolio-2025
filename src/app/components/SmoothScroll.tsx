"use client";
import { useEffect, useRef } from "react";
import { ScrollSmoother, ScrollTrigger } from "@/lib/gsap";

// ScrollSmoother around the page: native scroll, eased. Off for reduced motion and on touch
// screens, where native momentum already feels right.
export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // made in a task of its own after the sections have set up (see contextSoon), so the page's
    // start-up work isn't one long task
    let undo: (() => void) | undefined;
    const start = window.setTimeout(() => (undo = setUp()), 0);
    return () => {
      window.clearTimeout(start);
      undo?.();
    };
  }, []);

  return (
    <div ref={wrapper} id="smooth-wrapper">
      <div ref={content} id="smooth-content">
        {children}
      </div>
    </div>
  );

  function setUp() {
    const smoother = ScrollSmoother.create({
      wrapper: wrapper.current!,
      content: content.current!,
      smooth: 1.1,
      smoothTouch: false,
      effects: true,
    });
    // fonts change the layout once they arrive (a full refresh is costly: only if they weren't in yet)
    if (document.fonts.status !== "loaded") document.fonts.ready.then(() => ScrollTrigger.refresh());
    // Arriving with a hash ("/#studio" from the studio's "Back home"): jump there once ScrollTrigger
    // has refreshed, i.e. once the pinned sections have added their scroll length (measuring any
    // earlier lands short). The jump is queued, not made inside the refresh (scrolling there can
    // refresh again, and doing that synchronously locks the page up), and only a few are allowed.
    const target = window.location.hash ? document.querySelector(window.location.hash) : null;
    let tries = 0;
    let queued = 0;
    const jump = () => {
      window.clearTimeout(queued);
      queued = window.setTimeout(() => {
        if (target && tries++ < 3) smoother.scrollTo(target, false, "top top");
      }, 80);
    };
    if (target) {
      ScrollTrigger.addEventListener("refresh", jump);
      jump();
    }
    const stop = window.setTimeout(() => ScrollTrigger.removeEventListener("refresh", jump), 1500);
    return () => {
      window.clearTimeout(queued);
      window.clearTimeout(stop);
      ScrollTrigger.removeEventListener("refresh", jump);
      smoother.kill();
    };
  }
}

// GSAP and the plugins this site uses, registered once (all of them ship free in the gsap package).
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { CustomEase } from "gsap/CustomEase";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText, ScrambleTextPlugin, CustomEase, DrawSVGPlugin, MorphSVGPlugin);

// the site's two signature eases: a fast-out settle, and a little overshoot for things that land
CustomEase.create("settle", "0.16, 1, 0.3, 1");
CustomEase.create("land", "M0,0 C0.18,0.9 0.32,1.14 0.5,1.06 0.66,0.98 0.78,1 1,1");

/** gsap.context(), made in a task of its own a moment later. On load every section sets up its
 * animations at once, which made one long main-thread task (Lighthouse's Total Blocking Time);
 * a task per section keeps each short. Timers run in the order they were set, so ScrollTriggers
 * are still made top to bottom. Returns the cleanup. */
function contextSoon(setup: () => void, scope: Element) {
  let ctx: gsap.Context | undefined;
  const timer = window.setTimeout(() => (ctx = gsap.context(setup, scope)), 0);
  return () => {
    window.clearTimeout(timer);
    ctx?.revert();
  };
}

export { gsap, ScrollTrigger, ScrollSmoother, SplitText, contextSoon };

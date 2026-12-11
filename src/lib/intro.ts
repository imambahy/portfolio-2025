// The first-visit loader and the hero take turns: the hero's intro (and the section number's "1")
// wait for `introReady`, which the loader resolves as it opens, or straight away when it doesn't play.

export const INTRO_STORAGE_KEY = "intro-seen";

// Runs in <head> before first paint: the loader shows only on a visitor's first page of the session,
// not when they arrive at a section (/#stack), and not with reduced motion. Without JavaScript it never
// shows, since its CSS needs data-intro="play".
export const introInitScript = `try{if(!sessionStorage.getItem("${INTRO_STORAGE_KEY}")&&!location.hash&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.intro="play"}catch(e){}`;

let open = () => {};
export const introReady = new Promise<void>((resolve) => (open = resolve));
export const openIntro = () => open();

// Warms up what sits further down the page (the studio room, the exhibition's paintings) once the
// intro has played (~4 s after the loader opens, or `delay` ms) and the browser is idle, so it's ready
// by the time the visitor scrolls there. Returns a cancel function for effect cleanup.
export const afterIntro = (fn: () => void, delay = 4000) => {
  let dead = false;
  const run = () => !dead && fn();
  introReady.then(() => window.setTimeout(() => ("requestIdleCallback" in window ? requestIdleCallback(run) : run()), delay));
  return () => {
    dead = true;
  };
};

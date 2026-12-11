"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { gsap, ScrollTrigger, SplitText, contextSoon } from "@/lib/gsap";
import { loadSpotify, type SpotifyController } from "../spotify";
import { STAGE_PLAYLIST_ID } from "@/data/songs";
import type { Show } from "../stage/StageScene";
import { afterIntro } from "@/lib/intro";

// three.js loads once the stage is close, so the rest of the page stays light
const StageScene = dynamic(() => import("../stage/StageScene"), { ssr: false });

// Section 05, the stage: a night stage seen from the back of the field. The camera walks in as the
// section scrolls up, then (on wide screens) the section holds while it flies up to the stage. The setlist is Imam's Spotify playlist in Spotify's own player: pick a track
// and, while it plays, the beams open up, the wall goes on air, the crowd jumps and confetti drops.
// Without music (or before the playlist is in) "Lights on" runs the same show.

export default function Stage() {
  const root = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const show = useRef<Show>({ target: 0, burst: 0 });
  const [near, setNear] = useState(false);
  const [active, setActive] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [lights, setLights] = useState(false);

  // the show runs while a song plays or the lights are on; each start drops confetti
  const live = playing || lights;
  useEffect(() => {
    show.current.target = live ? 1 : 0;
    if (live) show.current.burst += 1;
  }, [live]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const soon = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "120% 0px" });
    const seen = new IntersectionObserver(([e]) => setActive(e.isIntersecting));
    soon.observe(el);
    seen.observe(el);
    // or after the intro, in idle time, so the stage is built before the visitor scrolls to it
    const cancelWarm = afterIntro(() => setNear(true));

    const q = gsap.utils.selector(el);
    const undo = contextSoon(() => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          wide: "(min-width: 761px) and (prefers-reduced-motion: no-preference)",
          narrow: "(max-width: 760px) and (prefers-reduced-motion: no-preference)",
          still: "(prefers-reduced-motion: reduce)",
        },
        (c) => {
          const { wide, still } = c.conditions as { wide: boolean; still: boolean };
          if (still) {
            progress.current = 1;
            return;
          }
          const title = SplitText.create(q(".stage__title")[0], { type: "lines", mask: "lines", linesClass: "line" });
          // The camera walks in from the back of the field as the section comes up (0..1). On wide
          // screens the section then holds for a screen's worth of scroll while the camera flies over
          // the crowd up to the stage (1..2), before the page goes on to the footer.
          const legs: ScrollTrigger[] = [];
          const sync = () => void (progress.current = legs.reduce((sum, t) => sum + t.progress, 0));
          legs.push(ScrollTrigger.create({ trigger: el, start: "top bottom", end: "top top", onUpdate: sync, onRefresh: sync }));
          if (wide) legs.push(ScrollTrigger.create({ trigger: el, start: "top top", end: "+=100%", pin: true, onUpdate: sync, onRefresh: sync }));
          sync();
          gsap
            .timeline({ scrollTrigger: { trigger: el, start: "top 60%", toggleActions: "play none none reverse" }, defaults: { ease: "settle" } })
            .from(q(".stage__caption > p.label"), { autoAlpha: 0, y: 12, duration: 0.6 }, 0)
            .from(title.lines, { yPercent: 110, duration: 0.9, stagger: 0.08 }, 0.1)
            .from(q(".stage__lead, .stage__lights, .stage__setlist"), { autoAlpha: 0, y: 18, duration: 0.7, stagger: 0.1 }, 0.4);
          return () => title.revert();
        }
      );
    }, el);
    return () => {
      cancelWarm();
      soon.disconnect();
      seen.disconnect();
      undo();
    };
  }, []);

  // Spotify's player for the playlist, made once the stage is close
  useEffect(() => {
    if (!near || !STAGE_PLAYLIST_ID || !host.current) return;
    let ctrl: SpotifyController | null = null;
    let cancelled = false;
    loadSpotify().then((api) => {
      if (cancelled || !host.current) return;
      const slot = document.createElement("div");
      host.current.appendChild(slot);
      api.createController(slot, { uri: `spotify:playlist:${STAGE_PLAYLIST_ID}`, width: "100%", height: 352 }, (c) => {
        ctrl = c;
        // Spotify's iframe comes without a title; screen readers need one
        host.current?.querySelector("iframe")?.setAttribute("title", "Spotify player: my playlist");
        c.addListener("playback_update", (e) => setPlaying(!e.data.isPaused && e.data.position < e.data.duration));
      });
    });
    return () => {
      cancelled = true;
      ctrl?.destroy();
    };
  }, [near]);

  return (
    <section ref={root} id="stage" className="stage" aria-labelledby="stage-title">
      <div className="stage__view">
        {near && <StageScene show={show} progress={progress} active={active} />}
        <div className="stage__shade" aria-hidden="true" />
        <div className="stage__caption">
          <p className="label">The Stage</p>
          <h2 id="stage-title" className="stage__title display">
            Request
            <br />
            a song.
          </h2>
          <p className="stage__lead">
            {STAGE_PLAYLIST_ID
              ? "My playlist is on the board. Pick a track and the stage plays it for you."
              : "The setlist is still being written. Until it's up, run the lights."}
          </p>
          <button type="button" className="stage__lights label" aria-pressed={lights} onClick={() => setLights((l) => !l)}>
            {lights ? "Lights off" : "Lights on"}
          </button>
        </div>
      </div>
      <div className="stage__setlist">
        <p className="label">Setlist{playing ? " · on air" : ""}</p>
        {STAGE_PLAYLIST_ID ? <div ref={host} className="stage__embed" /> : <p className="stage__soon">Coming soon: my playlist, right here.</p>}
      </div>
    </section>
  );
}

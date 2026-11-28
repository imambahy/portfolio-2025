"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import FestivalScene from "../festival/FestivalScene";
import SpotifyPlayer, { type SpotifyController } from "../festival/SpotifyPlayer";
import { SiSpotify } from "react-icons/si";
import { announce } from "../nowPlaying";

gsap.registerPlugin(ScrollTrigger);

const SONG_URI = "spotify:track:6ChHqkDkzTeC0X7J4wIoCY"; // John Mayer — St. Patrick's Day (Room for Squares)
const SONG_URL = "https://open.spotify.com/track/6ChHqkDkzTeC0X7J4wIoCY";
const SCENE = { w: 1600, h: 1000 };
const PORTRAIT_SPAN = 900; // scene units shown across a portrait screen

// Hobby: off the clock, Imam is at a gig. A doodle festival with a lively crowd; the record button
// plays the song through Spotify and the band (and the crowd) come alive.
export default function FestivalSection() {
  const [playing, setPlaying] = useState(false);
  // the header's "now playing" mark follows the song
  useEffect(() => {
    announce(playing ? "St. Patrick's Day, John Mayer" : null);
    return () => announce(null);
  }, [playing]);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // The record: opens the Spotify player and starts the song (the player must be visible to play,
  // so playback starts once the drawer has slid open); pressed again, it pauses and tucks it away.
  // Spotify's play() always starts from the top, so it's sent once; after that it's pause/resume,
  // and a second press while the drawer is still opening is ignored.
  const started = useRef(false);
  const pending = useRef(false);
  const onRecord = () => {
    const player = playerRef.current;
    if (!player || pending.current) return;
    if (playing) {
      player.pause();
      setDrawerOpen(false);
      return;
    }
    setDrawerOpen(true);
    pending.current = true;
    window.setTimeout(() => {
      pending.current = false;
      if (started.current) player.resume();
      else {
        started.current = true;
        player.play();
      }
    }, 350);
  };
  const playerRef = useRef<SpotifyController | null>(null);
  const playingRef = useRef(false);
  playingRef.current = playing;
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const scene = sceneRef.current;
    const intro = introRef.current;
    const svg = scene?.querySelector("svg");
    if (!stage || !scene || !intro || !svg) return;

    // Size and place the scene. Landscape: it covers the stage. Portrait: the middle 900 units (the
    // whole stage) fill the width, anchored to the bottom, with the sky colour above.
    const layout = () => {
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      const portrait = W / H < 1;
      const s = portrait ? W / PORTRAIT_SPAN : Math.max(W / SCENE.w, H / SCENE.h);
      Object.assign(svg.style, {
        width: `${SCENE.w * s}px`,
        height: `${SCENE.h * s}px`,
        left: `${(W - SCENE.w * s) / 2}px`,
        top: `${portrait ? H - SCENE.h * s : (H - SCENE.h * s) / 2}px`,
      });
    };
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(stage);

    // The crowd, lights and band repaint the scene every frame: run them only while a good part of
    // the stage is on screen (not when its edge just peeks into the stack or the footer), and the
    // band stops when you walk away from the festival altogether.
    const io = new IntersectionObserver(
      ([entry]) => {
        stage.classList.toggle("fest--paused", entry.intersectionRatio < 0.2);
        if (!entry.isIntersecting && playingRef.current) playerRef.current?.pause();
      },
      { threshold: [0, 0.2] }
    );
    io.observe(stage);

    const ctx = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      // the intro card rises in as the festival arrives
      gsap.from(intro, { y: 40, opacity: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: stage, start: "top 60%", once: true } });
      // with the scroll: the curtains part, then the stage lights come down onto the stage
      const show = gsap.timeline({ scrollTrigger: { trigger: stage, start: "top 85%", end: "top 15%", scrub: 1 } });
      show
        .fromTo(".fest__curtain--l", { xPercent: 0 }, { xPercent: -101, ease: "power2.inOut", duration: 1 }, 0)
        .fromTo(".fest__curtain--r", { xPercent: 0 }, { xPercent: 101, ease: "power2.inOut", duration: 1 }, 0)
        .from(".fest-beam", { scaleY: 0, transformOrigin: "50% 0%", ease: "power2.out", duration: 0.5, stagger: 0.12 }, 0.5);
      // and the crowd's rows drift at different speeds as the festival passes by (depth)
      gsap.utils.toArray<SVGGElement>(".crowd-row").forEach((row) => {
        const d = Number(row.dataset.depth);
        gsap.fromTo(row, { y: 70 * d }, { y: -70 * d, ease: "none", scrollTrigger: { trigger: stage, start: "top bottom", end: "bottom top", scrub: 1 } });
      });
    }, stage);

    return () => {
      ro.disconnect();
      io.disconnect();
      ctx.revert();
    };
  }, []);

  return (
    <section id="festival" className="fest" aria-labelledby="fest-title">
      <div
        ref={stageRef}
        className={`fest__stage${playing ? " is-playing" : ""}`}
      >
        <div ref={sceneRef} className="fest__scene">
          <FestivalScene />
        </div>
        {/* stage curtains that part as the festival scrolls in (open by default: no motion, no curtains) */}
        <div className="fest__curtain fest__curtain--l" aria-hidden="true" />
        <div className="fest__curtain fest__curtain--r" aria-hidden="true" />

        <header ref={introRef} className="fest__intro">
          <p className="fest__kicker">(Live)</p>
          <h2 id="fest-title" className="fest__title">
            I DO FEST
          </h2>
          <p className="fest__lede">
            Off the clock I&apos;m on stage. Press play and the band starts:
            the crowd&apos;s warmed up, the moon&apos;s melting, the speakers
            walked here themselves.
          </p>
          {/* our own record-player button; the Spotify embed behind it does the streaming */}
          <div className="vinyl">
            <button
              type="button"
              className="vinyl__button"
              onClick={onRecord}
              disabled={!ready}
              aria-pressed={playing}
              aria-expanded={drawerOpen}
              aria-controls="fest-player"
              aria-label={
                playing
                  ? "Pause St. Patrick's Day by John Mayer"
                  : "Play St. Patrick's Day by John Mayer"
              }
            >
              <svg
                className={`vinyl__disc${playing ? " is-spinning" : ""}`}
                viewBox="0 0 100 100"
                aria-hidden="true"
              >
                <circle
                  cx="50"
                  cy="50"
                  r="46"
                  fill="var(--ink)"
                  stroke="var(--ink)"
                  strokeWidth="3"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="36"
                  fill="none"
                  stroke="var(--background)"
                  strokeOpacity="0.3"
                  strokeWidth="2"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="28"
                  fill="none"
                  stroke="var(--background)"
                  strokeOpacity="0.3"
                  strokeWidth="2"
                />
                <circle cx="50" cy="50" r="17" fill="var(--background)" />
                <path
                  d="M41 30 a20 20 0 0 1 18 -1"
                  fill="none"
                  stroke="var(--background)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  opacity="0.6"
                />
                <circle cx="50" cy="50" r="3" fill="var(--ink)" />
              </svg>
              <span className="vinyl__icon" aria-hidden="true">
                {playing ? "❚❚" : "▶"}
              </span>
            </button>
            <div className="vinyl__meta">
              <span className="vinyl__title">St. Patrick&apos;s Day</span>
              <span className="vinyl__artist">John Mayer</span>
              <a
                className="vinyl__source"
                href={SONG_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <SiSpotify aria-hidden="true" />{" "}
                {ready ? "via Spotify" : "loading…"}
              </a>
            </div>
          </div>
          <div
            id="fest-player"
            className="spotify-drawer"
            data-open={drawerOpen}
          >
            <SpotifyPlayer
              uri={SONG_URI}
              onReady={(c) => {
                playerRef.current = c;
                setReady(true);
              }}
              onPlayingChange={setPlaying}
            />
          </div>
        </header>

      </div>
    </section>
  );
}

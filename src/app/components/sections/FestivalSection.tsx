"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import FestivalScene, { FEST_SCREEN } from "../festival/FestivalScene";
import SpotifyPlayer, {
  type SpotifyController,
} from "../festival/SpotifyPlayer";
import { SiSpotify } from "react-icons/si";
import { MEDIUM_PROFILE, formatDate, type ArticleSummary } from "@/lib/medium";

gsap.registerPlugin(ScrollTrigger);

const SONG_URI = "spotify:track:6ChHqkDkzTeC0X7J4wIoCY"; // John Mayer — St. Patrick's Day (Room for Squares)
const SONG_URL = "https://open.spotify.com/track/6ChHqkDkzTeC0X7J4wIoCY";
const SCENE = { w: 1600, h: 1000 };
const PORTRAIT_SPAN = 900; // scene units shown across a portrait screen
const BEAT = { zoom: 0.3, open: 1.05, active: 1.45, end: 2.0 }; // timeline units, scrubbed by the pin

// Hobby: the train's last stop is a music festival. Scrolling zooms into the stage screen, which opens
// up into the setlist: the latest Medium articles, each linking to its reader page on this site.
export default function FestivalSection({
  articles,
}: {
  articles: ArticleSummary[];
}) {
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // The record: opens the Spotify player and starts the song (the player must be visible to play,
  // so playback starts once the drawer has slid open); pressed again, it pauses and tucks it away.
  const onRecord = () => {
    const player = playerRef.current;
    if (!player) return;
    if (playing) {
      player.pause();
      setDrawerOpen(false);
      return;
    }
    setDrawerOpen(true);
    window.setTimeout(() => player.togglePlay(), 350);
  };
  const playerRef = useRef<SpotifyController | null>(null);
  const playingRef = useRef(false);
  playingRef.current = playing;
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const scene = sceneRef.current;
    const intro = introRef.current;
    const screen = screenRef.current;
    const svg = scene?.querySelector("svg");
    if (!stage || !scene || !intro || !screen || !svg) return;

    // Size and place the scene, and remember where the stage screen lands. Landscape: the scene covers
    // the stage. Portrait: the middle 900 units (the whole stage) fill the width, anchored to the bottom;
    // the sky colour fills the space above.
    const rect = { x: 0, y: 0, w: 0, h: 0 };
    const layout = () => {
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      const portrait = W / H < 1;
      const s = portrait
        ? W / PORTRAIT_SPAN
        : Math.max(W / SCENE.w, H / SCENE.h);
      const offX = (W - SCENE.w * s) / 2;
      const offY = portrait ? H - SCENE.h * s : (H - SCENE.h * s) / 2;
      Object.assign(svg.style, {
        width: `${SCENE.w * s}px`,
        height: `${SCENE.h * s}px`,
        left: `${offX}px`,
        top: `${offY}px`,
      });
      Object.assign(rect, {
        x: offX + FEST_SCREEN.x * s,
        y: offY + FEST_SCREEN.y * s,
        w: FEST_SCREEN.w * s,
        h: FEST_SCREEN.h * s,
      });
    };
    layout();

    // The crowd, beams and lights repaint the whole scene every frame: run them only while the
    // festival is on screen and the camera isn't zooming.
    let zooming = false;
    let onScreen = false;
    const setLive = () =>
      stage.classList.toggle("fest--paused", zooming || !onScreen);
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      // the band stops when you walk away from the festival
      if (!onScreen && playingRef.current) playerRef.current?.pause();
      setLive();
    });
    io.observe(stage);

    const mm = gsap.matchMedia();
    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        reduce: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { reduce } = context.conditions as { reduce: boolean };
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: () => `+=${window.innerHeight * BEAT.end * 1.4}`, // an unhurried dive into the screen
            pin: true,
            scrub: reduce ? true : 1,
            invalidateOnRefresh: true,
            onRefresh: layout,
            onUpdate: (self) => {
              const t = self.progress * tl.duration();
              screen.inert = t < BEAT.active;
              // composite the scene as one GPU layer while it zooms (smooth), not at rest (crisp)
              const nowZooming = t > BEAT.zoom && t < BEAT.active;
              if (nowZooming !== zooming) {
                zooming = nowZooming;
                scene.style.willChange = zooming ? "transform" : "auto";
                stage.classList.toggle("fest--zooming", zooming);
                setLive();
              }
            },
          },
        });

        if (reduce) {
          tl.to(intro, { autoAlpha: 0, duration: 0.4 }, BEAT.zoom).fromTo(
            screen,
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.5 },
            BEAT.open,
          );
        } else {
          // the camera dives into the stage screen…
          tl.to(intro, { autoAlpha: 0, y: -30, duration: 0.4 }, BEAT.zoom)
            .to(
              scene,
              {
                x: () => stage.clientWidth / 2 - (rect.x + rect.w / 2),
                y: () => stage.clientHeight / 2 - (rect.y + rect.h / 2),
                scale: () =>
                  Math.max(
                    stage.clientWidth / rect.w,
                    stage.clientHeight / rect.h,
                  ) * 1.04,
                transformOrigin: () =>
                  `${rect.x + rect.w / 2}px ${rect.y + rect.h / 2}px`,
                ease: "power2.in",
                duration: 1.1,
              },
              BEAT.zoom,
            )
            // …and once the (same-coloured) screen fills the view, the article list fades up on it
            .fromTo(
              screen,
              { autoAlpha: 0 },
              { autoAlpha: 1, ease: "power1.inOut", duration: 0.4 },
              BEAT.open,
            );
        }
        tl.to({}, { duration: BEAT.end - tl.duration() });
      },
    );

    return () => {
      io.disconnect();
      mm.revert();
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

        <header ref={introRef} className="fest__intro">
          <p className="fest__kicker">Hobby · last stop</p>
          <h2 id="fest-title" className="fest__title">
            Festival
          </h2>
          <p className="fest__lede">
            Off the clock I&apos;m at a gig, or writing. Press play and
            I&apos;ll take the stage.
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

        <div ref={screenRef} className="fest__screen" inert>
          <div className="fest__screen-inner setlist">
            {/* the poster's line-up: a big heading on the left, the articles as a numbered bill */}
            <header className="setlist__head">
              <p className="fest__kicker">Setlist · Medium</p>
              <h3 className="setlist__title">
                My writing
                <br />
                on Medium
              </h3>
              <p className="setlist__note">
                {articles.length} {articles.length === 1 ? "piece" : "pieces"} · latest first · read
                them here
              </p>
              <div className="setlist__actions">
                {playing && (
                  <button type="button" className="btn-outline text-xs" onClick={onRecord}>
                    Pause music
                  </button>
                )}
                <a className="btn-outline text-xs" href={MEDIUM_PROFILE} target="_blank" rel="noopener noreferrer">
                  Follow on Medium ↗
                </a>
              </div>
            </header>

            {articles.length > 0 ? (
              <ol className="setlist__list">
                {articles.map((a, i) => {
                  const date = new Date(a.publishedAt);
                  return (
                    <li key={a.slug}>
                      <Link href={`/articles/${a.slug}`} className="setlist__item">
                        <span className="setlist__no" aria-hidden="true">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="setlist__date" aria-hidden="true">
                          <span>{date.getUTCDate()}</span>
                          {date.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" })}
                        </span>
                        <span className="setlist__body">
                          <span className="setlist__name">{a.title}</span>
                          <span className="setlist__excerpt">{a.excerpt}</span>
                          <span className="setlist__meta">
                            {formatDate(a.publishedAt)} · {a.readingMinutes} min read
                            {a.tags.slice(0, 3).map((t) => (
                              <span key={t}> · #{t}</span>
                            ))}
                          </span>
                        </span>
                        <span className="setlist__arrow" aria-hidden="true">
                          →
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p className="fest__empty">
                The stage is quiet right now — read everything on{" "}
                <a href={MEDIUM_PROFILE} target="_blank" rel="noopener noreferrer">
                  Medium
                </a>
                .
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

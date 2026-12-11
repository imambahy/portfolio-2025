"use client";
import { useEffect, useRef, useState } from "react";
import { loadSpotify, type SpotifyController } from "../spotify";
import type { Song } from "@/data/songs";

// The song of the record on the turntable, through Spotify's embedded player, docked bottom right.
// The player is made ahead of time, on the visitor's first click, tap or key in the room (with
// `preload`'s track), so pressing play doesn't also build an iframe on that frame; not before, so
// Spotify's cookies don't come with just opening the page. A new record loads its
// track and plays it once (Spotify's play() always starts from the top, so it's sent once per
// track); "Lift the needle" pauses.
export default function NowPlaying({ song, preload, onStop }: { song: Song | null; preload: string; onStop: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const ctrl = useRef<SpotifyController | null>(null);
  const loaded = useRef(`spotify:track:${preload}`);
  const started = useRef<string | null>(null);
  const wanted = useRef<string | null>(null);
  const [ready, setReady] = useState(false);

  // plays the wanted track: load it if it isn't the one in the player, then play once
  const start = () => {
    const c = ctrl.current;
    const uri = wanted.current;
    if (!c || !uri || started.current === uri) return;
    started.current = uri;
    if (loaded.current === uri) return c.play();
    loaded.current = uri;
    c.loadUri(uri);
    window.setTimeout(() => wanted.current === uri && c.play(), 450);
  };

  useEffect(() => {
    let cancelled = false;
    const FIRST = ["pointerdown", "keydown", "touchstart"] as const;
    const make = () => {
      FIRST.forEach((t) => window.removeEventListener(t, make));
      loadSpotify().then((api) => {
        if (cancelled || !host.current || ctrl.current) return;
        const el = document.createElement("div");
        host.current.appendChild(el);
        api.createController(el, { uri: loaded.current, width: "100%", height: 80 }, (c) => {
          ctrl.current = c;
          // Spotify's iframe comes without a title; screen readers need one
          host.current?.querySelector("iframe")?.setAttribute("title", "Spotify player: now playing");
          c.addListener("ready", () => {
            setReady(true);
            start();
          });
        });
      });
    };
    FIRST.forEach((t) => window.addEventListener(t, make, { passive: true }));
    return () => {
      cancelled = true;
      FIRST.forEach((t) => window.removeEventListener(t, make));
    };
    // made once; `start` reads refs only
  }, []);

  useEffect(() => {
    wanted.current = song ? `spotify:track:${song.id}` : null;
    start();
  }, [song]);

  const stop = () => {
    ctrl.current?.pause();
    started.current = null;
    onStop();
  };

  return (
    <div className="walk-player" data-open={!!song}>
      <div className="walk-player__bar">
        <span className="label">{song ? `${song.artist} — ${song.title}` : ""}</span>
        <button type="button" className="walk-player__stop label" onClick={stop}>
          Lift the needle
        </button>
      </div>
      <div ref={host} className="walk-player__embed" aria-busy={!ready} />
    </div>
  );
}

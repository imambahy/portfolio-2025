"use client";
import { useEffect, useRef } from "react";
import { loadApi, type SpotifyController } from "../../festival/SpotifyPlayer";
import { announce } from "../../nowPlaying";
import type { Song } from "./songs";

// The song on the turntable, through Spotify's embedded player and its iFrame API (the player has
// to stay visible, by Spotify's terms). One player lives for the whole visit, so the music carries
// on while you browse: docked under the record's drawer while it's open, as a small strip in the
// corner after. Spotify's script (shared with the festival's player) loads only when the first
// record is played.

type Props = { song: Song | null; docked: "drawer" | "mini"; label: string; onStop: () => void };

export default function NowPlaying({ song, docked, label, onStop }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const ctrl = useRef<SpotifyController | null>(null);
  const loaded = useRef(""); // the uri the player has
  const wanted = useRef(""); // the uri it should have
  const creating = useRef(false);
  const started = useRef(""); // the uri we've already told to play

  // Spotify's play() always starts the track from the top, and "ready" can fire more than once,
  // so each track is told to play exactly once (or the first second plays, then starts over)
  const start = (c: SpotifyController) => {
    const uri = wanted.current;
    if (!uri || started.current === uri) return;
    started.current = uri;
    c.play();
  };

  // the header's "now playing" mark follows the record on the turntable
  useEffect(() => {
    announce(song ? `${song.title}, ${song.artist}` : null);
    return () => announce(null);
  }, [song]);

  useEffect(() => {
    if (!song) {
      wanted.current = "";
      started.current = "";
      ctrl.current?.pause();
      return;
    }
    const uri = `spotify:track:${song.id}`;
    wanted.current = uri;
    const c = ctrl.current;
    if (c) {
      if (loaded.current === uri) {
        start(c); // the same record again, after the needle was lifted
        return;
      }
      c.loadUri(uri); // "ready" follows once it's loaded, and starts it
      loaded.current = uri;
      const id = window.setTimeout(() => start(c), 1500); // in case "ready" doesn't come
      return () => window.clearTimeout(id);
    }
    if (creating.current) return;
    creating.current = true;
    loadApi().then((a) => {
      const el = document.createElement("div");
      host.current?.appendChild(el);
      a.createController(el, { uri: wanted.current || uri, width: "100%", height: 80 }, (made) => {
        ctrl.current = made;
        loaded.current = wanted.current || uri;
        made.addListener("ready", () => {
          if (!wanted.current) return;
          if (wanted.current !== loaded.current) {
            made.loadUri(wanted.current); // another record was put on while it loaded
            loaded.current = wanted.current;
            return;
          }
          start(made);
        });
      });
    });
  }, [song]);

  return (
    <div className={`shop-player shop-player--${docked}`} hidden={!song} aria-label={`Sedang diputar: ${label}`}>
      {docked === "mini" && (
        <div className="shop-player__top">
          <span className="shop-player__label">
            <span className="rec-eq" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            {label}
          </span>
          <button type="button" className="shop-player__stop" onClick={onStop}>
            Angkat jarum
          </button>
        </div>
      )}
      <div ref={host} className="shop-player__embed" />
    </div>
  );
}

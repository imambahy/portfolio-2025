"use client";
import { useEffect, useRef } from "react";

// Official Spotify embed (the song is streamed by Spotify, not hosted here), driven through Spotify's
// iFrame API. It must stay visible to play (Spotify refuses hidden embeds, and its rules forbid hiding
// them), so the page reveals it in a drawer when the visitor asks for the song.
// https://developer.spotify.com/documentation/embeds/references/iframe-api

export type SpotifyController = {
  pause: () => void;
  play: () => void;
  resume: () => void;
  togglePlay: () => void;
  loadUri: (uri: string) => void;
  destroy: () => void;
  addListener: (event: "playback_update" | "ready", cb: (e: { data: { isPaused: boolean } }) => void) => void;
};
type IFrameAPI = {
  createController: (
    el: HTMLElement,
    options: { uri: string; width?: string | number; height?: string | number },
    cb: (controller: SpotifyController) => void
  ) => void;
};
declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: IFrameAPI) => void;
  }
}

let apiPromise: Promise<IFrameAPI> | undefined;
/** Spotify's iFrame API, fetched once (shared with the studio's record shop). */
export function loadApi() {
  apiPromise ??= new Promise((resolve) => {
    window.onSpotifyIframeApiReady = resolve;
    const script = document.createElement("script");
    script.src = "https://open.spotify.com/embed/iframe-api/v1";
    script.async = true;
    document.body.appendChild(script);
  });
  return apiPromise;
}

type Props = {
  uri: string;
  onReady: (controller: SpotifyController) => void;
  onPlayingChange: (playing: boolean) => void;
};

export default function SpotifyPlayer({ uri, onReady, onPlayingChange }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const callbacks = useRef({ onReady, onPlayingChange });
  callbacks.current = { onReady, onPlayingChange };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let controller: SpotifyController | undefined;
    let cancelled = false;

    // Only fetch Spotify's script once the player is close to the viewport.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const mount = document.createElement("div"); // the API replaces this node with its iframe
        host.appendChild(mount);
        loadApi().then((api) => {
          if (cancelled) return;
          api.createController(mount, { uri, width: "100%", height: 80 }, (c) => {
            controller = c;
            c.addListener("playback_update", (e) => callbacks.current.onPlayingChange(!e.data.isPaused));
            callbacks.current.onReady(c);
          });
        });
      },
      { rootMargin: "600px" }
    );
    io.observe(host.parentElement ?? host); // the host may be collapsed (0px) inside a closed drawer

    return () => {
      cancelled = true;
      io.disconnect();
      controller?.destroy();
    };
  }, [uri]);

  return <div ref={hostRef} className="spotify-player" aria-hidden="true" />;
}

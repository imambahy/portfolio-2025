// Spotify's iFrame API: one shared loader, and a thin controller type. The embed must stay visible
// to play; visitors who aren't signed in to Spotify hear a 30-second preview.

export type SpotifyController = {
  loadUri: (uri: string) => void;
  play: () => void;
  pause: () => void;
  resume: () => void;
  togglePlay: () => void;
  addListener: (event: "ready" | "playback_update", cb: (e: { data: { isPaused: boolean; position: number; duration: number } }) => void) => void;
  destroy: () => void;
};
type IFrameAPI = {
  createController: (el: HTMLElement, options: { uri: string; width?: string | number; height?: number }, cb: (c: SpotifyController) => void) => void;
};

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: IFrameAPI) => void;
  }
}

let api: Promise<IFrameAPI> | null = null;

/** Loads the iFrame API once. */
export function loadSpotify() {
  api ??= new Promise((resolve) => {
    window.onSpotifyIframeApiReady = (a) => resolve(a);
    const s = document.createElement("script");
    s.src = "https://open.spotify.com/embed/iframe-api/v1";
    s.async = true;
    document.body.appendChild(s);
  });
  return api;
}

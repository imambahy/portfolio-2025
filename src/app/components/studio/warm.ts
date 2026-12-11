// The home page's studio room as files: the models, textures and light map that Room (without `full`)
// loads. Keep in step with Room.tsx; a file missing here is only fetched later, not lost.
const A = "/assets/studio";
const MODELS = [
  "modern_ceiling_lamp_01",
  "wooden_display_shelves_01",
  "modern_wooden_cabinet",
  "mid_century_lounge_chair",
  "Ottoman_01",
  "side_table_01",
  "Ukulele_01",
  "hanging_picture_frame_01",
];
const FILES = [
  `${A}/art_studio_512.hdr`,
  ...["wood_floor", "painted_plaster_wall"].flatMap((t) => ["diff", "nor_gl", "rough"].map((m) => `${A}/textures/${t}/${t}_${m}_1k.webp`)),
  ...["study-in-blue", "low-tide", "field"].map((a) => `/assets/art/${a}.webp`),
];

const get = (url: string) => fetch(url).then((r) => r.blob());

// Downloads the room into the browser's HTTP cache without parsing anything, so it costs no main
// thread time; when the room is built later (first scroll, or after the intro) its files are local.
// Each model's .gltf names its own .bin and textures.
export function warmStudioFiles() {
  FILES.forEach((f) => get(f).catch(() => {}));
  MODELS.forEach((m) => {
    const base = `${A}/${m}/`;
    fetch(`${base}${m}.gltf`)
      .then((r) => r.json())
      .then((g: { buffers?: { uri?: string }[]; images?: { uri?: string }[] }) => {
        const uris = new Set([...(g.buffers ?? []), ...(g.images ?? [])].map((x) => x.uri).filter((u): u is string => !!u));
        uris.forEach((u) => get(base + u).catch(() => {}));
      })
      .catch(() => {});
  });
}

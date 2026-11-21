// Beats of the pinned home stage (IntroMapFlip), in timeline units; the whole timeline is scrubbed
// by the pinned scroll. Shared so other parts of the page (the home departure board) can jump to them.
export const STAGE_TRIGGER_ID = "home-stage";

export const BEAT = {
  flip: 0, // 0 → 2: card flips from the intro to the map
  mapActive: 1, // map takes input from mid-flip
  mapSettled: 2.2, // flip finished: a good place to land on the map
  trainDeparts: 3.6, // after a pause to explore the map, the KRL pulls out…
  ride: 2.6, // …and in one run goes west, round the bend and down to the education line
  pan: 4.0, // camera follows the train west; the tech stack slides in
  techActive: 4.6,
  techSettled: 5.4, // pan finished: a good place to land on the tech stack
  end: 6.6,
};

// Reduced motion: no rotation or travel, just fades at roughly the same beats.
export const BEAT_REDUCED = { mapActive: 1, techFade: 3.6, techActive: 4.1, end: 5.0 };

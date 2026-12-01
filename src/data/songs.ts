// The song each record plays, through Spotify's own embedded player (visitors who aren't signed in
// to Spotify hear a 30-second preview). Track IDs were checked against
// Spotify's oEmbed on 2026-11-28. Chosen to fit each record.

export type Song = { id: string; artist: string; title: string };

export const SONGS: Record<string, Song> = {
  gunadarma: { id: "6atVS7UZBxoyJkkteM62u5", artist: "John Mayer", title: "Clarity" },
  bangkit: { id: "5imShWWzwqfAJ9gXFpGAQh", artist: "John Mayer", title: "Waiting On the World to Change" },
  smile: { id: "6yOiZqly2bWcPGm9EFtMlT", artist: "Pierce The Veil", title: "Hold On Till May" },
  certifications: { id: "3SktMqZmo3M9zbB7oKMIF7", artist: "John Mayer", title: "Gravity" },
  kicksolution: { id: "1JVVwxGijBLfUi5y7kLbq7", artist: "Pierce The Veil", title: "King For A Day" },
  purwadhika: { id: "6fdHJJZ1KPvyzssi4YNjd7", artist: "Pierce The Veil", title: "One Hundred Sleepless Nights" },
  komorebi: { id: "2jdAk8ATWIL3dwT47XpRfu", artist: "John Mayer", title: "Slow Dancing in a Burning Room" },
  eventify: { id: "464M6IaESulUuBvWp3qD1r", artist: "Pierce The Veil", title: "Bulls In The Bronx" },
  nginepin: { id: "3E6iea9uEmB7gRru4lyP6h", artist: "John Mayer", title: "Stop This Train" },
  unicef: { id: "5FPnjikbwlDMULCCCa6ZCJ", artist: "John Mayer", title: "Daughters" },
  "notch-website": { id: "4T6FWA703h6H7zk1FoSARw", artist: "John Mayer", title: "New Light" },
  diva: { id: "3fWibgdtgIie6LKTZ2rUoI", artist: "Pierce The Veil", title: "So Far So Fake" },
};

/** The stage's setlist: Imam's Spotify playlist (the ID from its open.spotify.com/playlist/… link),
 * played through Spotify's embed so visitors pick the track. Empty until the link is in. */
export const STAGE_PLAYLIST_ID = "4PzbqtV8PJpr9D2mJPSr39";

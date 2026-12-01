import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // the career page was /map before it became the studio; old links keep working
  async redirects() {
    return [{ source: "/map", destination: "/studio", permanent: true }];
  },
  // No other site may frame these pages (clickjacking), and pages opened from here don't get a
  // handle on this window. Popups stay allowed, for Spotify's sign-in from its embeds.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
        ],
      },
      // The studio's models, textures and the paintings rarely change: browsers keep them a day and,
      // for a month after, reuse them while checking for a newer copy in the background. (Vercel
      // serves public files with max-age=0, so every visit asked again for ~100 files.)
      {
        source: "/assets/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }],
      },
    ];
  },
};

export default nextConfig;

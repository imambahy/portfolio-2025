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
    ];
  },
};

export default nextConfig;

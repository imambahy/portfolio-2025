import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";
import { projects } from "@/data/projects";
import { stack } from "@/data/stack";
import { education } from "@/data/education";
import { MELT_PATH } from "./components/doodles/paths";

// Social preview card (1200x630), in the home page's style: the hero as the record's sleeve, the
// title and the role on the left, the cover (the melting record over the sea, the sticker, the
// record peeking out) on the right. Generated at build time by Next.
export const alt = `${SITE.fullName} — ${SITE.jobTitle}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BLUE = "#1e1299";
const PAPER = "#fbfbf8";
const MUTED = "#646a78";

// The site font (Inter Tight 600 and 700), fetched at build time as TTF (the image renderer can't
// read woff2). If the fetch fails, the card still renders with the default font.
async function loadInterTight(): Promise<{ weight: 600 | 700; data: ArrayBuffer }[]> {
  try {
    const css = await (await fetch("https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700")).text();
    const faces = [...css.matchAll(/font-weight: (\d+);[^}]*?src: url\((.+?)\) format\('(?:truetype|opentype)'\)/g)];
    return await Promise.all(
      faces.map(async ([, weight, url]) => ({
        weight: Number(weight) as 600 | 700,
        data: await (await fetch(url)).arrayBuffer(),
      }))
    );
  } catch {
    return [];
  }
}

export default async function OpengraphImage() {
  const fonts = await loadInterTight();
  const pad = (n: number) => String(n).padStart(2, "0");
  const small = { fontSize: 18, fontWeight: 600, letterSpacing: 0.5, textTransform: "uppercase" } as const;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: PAPER, color: BLUE, fontFamily: fonts.length ? "Inter Tight" : "sans-serif" }}>
        {/* the back of the sleeve */}
        <div style={{ position: "absolute", left: 64, top: 52, width: 600, display: "flex", flexDirection: "column" }}>
          <span style={small}>{`${pad(projects.length)} tracks (projects) · ${pad(stack.length)} instruments (tools) · ${pad(education.length)} sessions`}</span>
          <span style={{ ...small, color: MUTED, marginTop: 10 }}>LP · RJ-01 · 2023 — now</span>
          <span style={{ marginTop: 34, fontSize: 132, fontWeight: 700, lineHeight: 0.86, letterSpacing: -6, textTransform: "uppercase" }}>Rekam</span>
          <span style={{ fontSize: 132, fontWeight: 700, lineHeight: 0.86, letterSpacing: -6, textTransform: "uppercase" }}>Jejak</span>
          <span style={{ marginTop: 34, fontSize: 30, fontWeight: 700, lineHeight: 1.05, letterSpacing: -0.6, textTransform: "uppercase" }}>Fullstack software engineer,</span>
          <span style={{ fontSize: 30, fontWeight: 700, lineHeight: 1.05, letterSpacing: -0.6, textTransform: "uppercase" }}>shipping to production</span>
          <span style={{ fontSize: 30, fontWeight: 700, lineHeight: 1.05, letterSpacing: -0.6, textTransform: "uppercase" }}>(occasionally on vibes)</span>
          <span style={{ ...small, marginTop: 30 }}>{SITE.fullName}</span>
        </div>
        {/* the record, peeking out of the sleeve */}
        <div style={{ position: "absolute", left: 830, top: 118, width: 400, height: 400, borderRadius: 200, background: "#1d1670", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 120, height: 120, borderRadius: 60, background: "#dcd8ec", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 700 }}>RJ</div>
        </div>
        {/* the cover */}
        <div style={{ position: "absolute", left: 690, top: 100, width: 430, height: 430, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 22, background: PAPER, border: `4px solid ${BLUE}`, boxShadow: `14px 14px 0 #dcd8ec` }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase" }}>
            <span>RJ-01</span>
            <span>33⅓ RPM · Side A</span>
          </div>
          <svg width="290" height="277" viewBox="0 0 220 210" style={{ margin: "0 auto" }}>
            <path d="M6 131 C70 128 150 133 214 130" fill="none" stroke={BLUE} strokeWidth="5" strokeLinecap="round" />
            <path d={MELT_PATH} fill={BLUE} stroke={BLUE} strokeWidth="5" strokeLinejoin="round" />
            <path d="M60 82 A50 50 0 0 1 160 82 M72 82 A38 38 0 0 1 148 82" fill="none" stroke={PAPER} strokeWidth="2.5" />
            <circle cx="110" cy="82" r="20" fill="#dcd8ec" stroke={BLUE} strokeWidth="5" />
            <circle cx="110" cy="82" r="4" fill={PAPER} />
          </svg>
          <svg width="382" height="50" viewBox="0 0 300 40">
            <path d="M6 10 C40 2 60 18 96 10 S150 2 186 10 S250 18 294 8 M20 30 C54 22 76 38 110 30 S166 22 200 30 S256 38 284 28" fill="none" stroke={BLUE} strokeWidth="4" strokeLinecap="round" />
          </svg>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase" }}>
            <span>Imam Bahy</span>
            <span>Rekam Jejak</span>
          </div>
        </div>
        {/* the sticker on the shrink-wrap */}
        <div style={{ position: "absolute", left: 1040, top: 150, width: 118, height: 118, borderRadius: 59, background: BLUE, color: PAPER, border: `4px solid ${PAPER}`, boxShadow: `0 0 0 3px ${BLUE}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase", transform: "rotate(12deg)" }}>
          <span>Occasionally</span>
          <span>vibe-coded</span>
        </div>
      </div>
    ),
    { ...size, fonts: fonts.map((f) => ({ name: "Inter Tight", data: f.data, weight: f.weight, style: "normal" as const })) }
  );
}

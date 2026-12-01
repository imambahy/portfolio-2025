import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";

// Social preview card (1200x630) in the site's colours: the blue band with TRACK RECORD over paper,
// the name and role above it. Generated at build time by Next.
export const alt = `${SITE.fullName} — ${SITE.jobTitle}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BLUE = "#1e1299";
const PAPER = "#fbfbf8";

// Bagel Fat One, fetched at build time as TTF (the renderer can't read woff2); without it the card
// falls back to the default font.
async function bagel(): Promise<ArrayBuffer | null> {
  try {
    const css = await (await fetch("https://fonts.googleapis.com/css2?family=Bagel+Fat+One")).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1];
    return url ? await (await fetch(url)).arrayBuffer() : null;
  } catch {
    return null;
  }
}

export default async function Image() {
  const font = await bagel();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: PAPER, color: BLUE, padding: "56px 0" }}>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "0 64px", fontSize: 26, letterSpacing: 2 }}>
          <span>{SITE.fullName.toUpperCase()}</span>
          <span>PORTFOLIO · 2026</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", height: 250, background: BLUE, color: PAPER, padding: "0 64px", fontSize: 170, fontFamily: font ? "Bagel" : undefined }}>TRACK RECORD</div>
        <div style={{ display: "flex", padding: "0 64px", fontSize: 34 }}>Fullstack Web Developer, building web apps end to end.</div>
      </div>
    ),
    { ...size, fonts: font ? [{ name: "Bagel", data: font, weight: 400, style: "normal" }] : [] }
  );
}

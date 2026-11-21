import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";

// Social preview card (1200x630), in the home page's style: the statement headline on paper with the
// name as a small label, and the departure board as a flat list. Generated at build time by Next.
export const alt = `${SITE.fullName} — ${SITE.jobTitle}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BLUE = "#1e1299";
const PAPER = "#fbfbf8";
const MUTED = "#646a78";

const ROWS = [
  ["01", "PROJECT MAP", "BOARDING"],
  ["02", "TECH STACK", "ON TIME"],
  ["03", "EDUCATION", "ON TIME"],
  ["04", "FESTIVAL", "ON TIME"],
  ["05", "CONTACT", "LAST STOP"],
];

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
  const label = { fontSize: 20, fontWeight: 600, letterSpacing: 0.4 } as const;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: PAPER,
          color: BLUE,
          padding: "56px 64px",
          fontFamily: fonts.length ? "Inter Tight" : "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", ...label }}>
          <span style={{ color: MUTED }}>NOW BOARDING · PLATFORM 1</span>
          <span>IMAM BAHY · FULLSTACK WEB DEVELOPER</span>
        </div>
        <div style={{ display: "flex", flex: 1, alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 116, fontWeight: 700, lineHeight: 0.92, letterSpacing: -5 }}>
            <span>I build web apps</span>
            <span>end to end.</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 40 }}>
          <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 10, borderBottom: `3px solid ${BLUE}`, ...label }}>
            <span>DEPARTURES</span>
            <span>WIB</span>
          </div>
          <div style={{ display: "flex" }}>
            {ROWS.map(([no, to, status]) => (
              <div
                key={no}
                style={{ display: "flex", flexDirection: "column", flex: 1, padding: `12px 12px 0 ${no === "01" ? 0 : 14}px`, borderLeft: no === "01" ? "none" : `1px solid ${BLUE}33` }}
              >
                <span style={{ fontSize: 16, fontWeight: 600, opacity: 0.6 }}>{no}</span>
                <span style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>{to}</span>
                <span style={{ fontSize: 15, fontWeight: 600, marginTop: 4, opacity: status === "BOARDING" ? 1 : 0.65 }}>{status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: fonts.map((f) => ({ name: "Inter Tight", data: f.data, weight: f.weight, style: "normal" as const })) }
  );
}

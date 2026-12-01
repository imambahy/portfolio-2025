import type { Metadata } from "next";
import Header from "../components/Header";
import WalkLoader from "../components/studio/WalkLoader";
import { SITE } from "@/lib/site";

const DESCRIPTION = "Imam Bahy's vinyl studio: walk in, hear his music and read his experience, one record at a time.";

export const metadata: Metadata = {
  title: "Studio",
  description: DESCRIPTION,
  alternates: { canonical: "/studio" },
  openGraph: { type: "website", url: "/studio", siteName: SITE.name, title: `Studio — ${SITE.fullName}`, description: DESCRIPTION, locale: "en_US" },
  twitter: { card: "summary_large_image", title: `Studio — ${SITE.fullName}`, description: DESCRIPTION },
};

// The vinyl studio in first person (components/studio/Walk.tsx): the same room as the home page's
// preview, walkable.
export default function StudioPage() {
  return (
    <>
      <Header />
      <main className="walk-page">
        <h1 className="sr-only">Vinyl Studio: a room where each record is one of Imam Bahy&apos;s studies or projects</h1>
        <WalkLoader />
      </main>
    </>
  );
}

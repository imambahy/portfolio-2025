import type { Metadata } from "next";
import Navbar from "../components/Navbar";
import ShopLoader from "../components/studio/shop/ShopLoader";
import { SITE } from "@/lib/site";

const DESCRIPTION = "Imam Bahy's career as a small record shop you walk through: take a record, put it on the turntable, and its song plays while its sleeve notes open.";

// The card image is opengraph-image.png next to this page (a screenshot of the shop); the title and description are
// set here so the preview doesn't repeat the home page's.
export const metadata: Metadata = {
  title: "Studio",
  description: DESCRIPTION,
  alternates: { canonical: "/studio" },
  openGraph: {
    type: "website",
    url: "/studio",
    siteName: SITE.name,
    title: `Studio — ${SITE.fullName}`,
    description: DESCRIPTION,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: `Studio — ${SITE.fullName}`, description: DESCRIPTION },
};

export default function StudioPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="map-game">
        <h1 className="sr-only">Studio: a record shop where every record is a study or a project of Imam Bahy&apos;s</h1>
        <ShopLoader />
      </main>
    </div>
  );
}

import Navbar from "./components/Navbar";
import SmoothScroll from "./components/SmoothScroll";
import SiteFooter from "./components/SiteFooter";
import HeroSection from "./components/sections/HeroSection";
import ShopfrontSection from "./components/sections/ShopfrontSection";
import StackSection from "./components/sections/StackSection";
import FestivalSection from "./components/sections/FestivalSection";
import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import { stack } from "@/data/stack";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// Structured data so search engines know who this site is about.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE.fullName,
  alternateName: SITE.name,
  url: SITE.url,
  email: `mailto:${SITE.email}`,
  jobTitle: SITE.jobTitle,
  address: { "@type": "PostalAddress", addressCountry: "ID" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Universitas Gunadarma" },
  knowsAbout: stack.filter((t) => t.group !== "Software").map((t) => t.name),
  sameAs: SITE.sameAs,
};

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      {/* the fixed header stays outside the smoothed content */}
      <Navbar />

      <SmoothScroll>
        <HeroSection />
        <ShopfrontSection />
        <StackSection />
        <FestivalSection />
        <SiteFooter />
      </SmoothScroll>
    </div>
  );
}

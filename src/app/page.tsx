import Header from "./components/Header";
import Loader from "./components/Loader";
import Rails from "./components/Rails";
import SectionLine from "./components/SectionLine";
import SmoothScroll from "./components/SmoothScroll";
import Hero from "./components/sections/Hero";
import StudioPreview from "./components/sections/StudioPreview";
import Stack from "./components/sections/Stack";
import Exhibition from "./components/sections/Exhibition";
import Stage from "./components/sections/Stage";
import Footer from "./components/sections/Footer";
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
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      {/* fixed pieces stay outside the smoothed content */}
      <Loader />
      <Header />
      <Rails />
      <SectionLine />
      <SmoothScroll>
        <main className="page">
          <Hero />
          <StudioPreview />
          <Stack />
          <Exhibition />
          <Stage />
          <Footer />
        </main>
      </SmoothScroll>
    </>
  );
}

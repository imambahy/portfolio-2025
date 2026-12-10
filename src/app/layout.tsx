import type { Metadata } from "next";
import { Bagel_Fat_One, Inter_Tight, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { themeInitScript } from "./theme";
import { introInitScript } from "@/lib/intro";
import { SITE } from "@/lib/site";

// Three faces: Bagel Fat One (chunky, round) for the big headings, Inter Tight for everything you
// read, and a monospace for the small caps labels and numbers.
const bagel = Bagel_Fat_One({ variable: "--font-bagel", subsets: ["latin"], weight: "400" });
const interTight = Inter_Tight({ variable: "--font-inter-tight", subsets: ["latin"] });
const mono = JetBrains_Mono({ variable: "--font-mono", subsets: ["latin"], weight: ["500", "700"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.fullName} — ${SITE.jobTitle}`,
    template: `%s — ${SITE.name}`,
  },
  description: SITE.description,
  keywords: ["Imam Bahy", "Fullstack Software Engineer", "Web Developer Indonesia", "Next.js", "NestJS", "Go", "Laravel", "Express", "TypeScript", "Portfolio"],
  authors: [{ name: SITE.fullName, url: SITE.url }],
  creator: SITE.fullName,
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE.name,
    title: `${SITE.fullName} — ${SITE.jobTitle}`,
    description: SITE.description,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.fullName} — ${SITE.jobTitle}`,
    description: SITE.description,
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // suppressHydrationWarning: the init script may set data-theme before React hydrates.
    <html lang="en" className={`${bagel.variable} ${interTight.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: introInitScript }} />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}

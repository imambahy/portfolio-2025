import type { Metadata } from "next";
import { Inter_Tight, Shantell_Sans } from "next/font/google";
import "./globals.css";
import { themeInitScript } from "./theme";
import DoodleDefs from "./components/DoodleDefs";
import { SITE } from "@/lib/site";

// The only typeface: a tight grotesque for headlines, body and the small data labels alike.
const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
});

// Marker hand-lettering, only for text drawn inside the doodles (banners, signs, map labels).
const shantell = Shantell_Sans({
  variable: "--font-shantell",
  subsets: ["latin"],
  weight: "700", // the only weight drawn in the doodles; a single static file is much smaller
});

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
    <html lang="en" className={`${interTight.variable} ${shantell.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased">
        <DoodleDefs />
        {children}
      </body>
    </html>
  );
}

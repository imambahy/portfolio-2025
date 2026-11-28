// Single source of truth for portfolio projects (stations on the Work line of the route diagram).
// Ordered chronologically.

export type Project = {
  id: string;
  title: string;
  category: string;
  period: string;
  context: string;
  role: string;
  summary: string;
  stack: string[];
  links: { label: string; href: string }[];
};

export const projects: Project[] = [
  {
    id: "smile",
    title: "SMILE — Mental Health Support Chatbot",
    category: "Mental Health / AI Chatbot",
    period: "Feb – Jul 2023",
    context: "Bangkit Academy capstone",
    role: "Cloud computing — backend API",
    summary:
      "A supportive chatbot that helps young people talk through mental-health worries, with saved chat history. I built the Node.js REST API and deployed it on Google Cloud Run.",
    stack: ["Node.js", "Express", "Sequelize", "MySQL", "Google Cloud Run", "Cloud Storage"],
    links: [{ label: "GitHub", href: "https://github.com/zaidannoor/Bangkit-capstone?tab=readme-ov-file" }],
  },
  {
    id: "kicksolution",
    title: "Kicksolution — Shoe Cleaning Service",
    category: "E-commerce / Shoe Care",
    period: "2024 – 2025",
    context: "Personal project",
    role: "Full-stack developer",
    summary:
      "Website for a shoe-cleaning service built with Laravel, MySQL and Ajax. Followed by Kickshoes, an in-progress store for shoes, socks and merch with a product catalog, cart and a Filament admin panel.",
    stack: ["Laravel", "PHP", "MySQL", "Ajax", "Filament", "Tailwind CSS"],
    links: [
      { label: "Kicksolution repo", href: "https://github.com/imambahy/kicksolution/tree/master" },
      { label: "Kickshoes repo", href: "https://github.com/imambahy/kickshoes" },
    ],
  },
  {
    id: "komorebi",
    title: "Komorebi — Company Profile Website",
    category: "Fullstack Development / Web Application",
    period: "Jul – Aug 2025",
    context: "Purwadhika bootcamp",
    role: "Front-end developer",
    summary:
      "Responsive company profile website with animated sections, built with Next.js and Framer Motion and backed by Backendless for its data.",
    stack: ["Next.js", "TypeScript", "Framer Motion", "Headless UI", "Backendless"],
    links: [
      { label: "GitHub", href: "https://github.com/imambahy/komorebi" },
    ],
  },
  {
    id: "eventify",
    title: "Eventify — Event Management System",
    category: "Event Management / Event Booking Platform",
    period: "Aug – Oct 2025",
    context: "Purwadhika mini project",
    role: "Full-stack developer",
    summary:
      "Event platform where organizers publish events and attendees book them, with an organizer dashboard. Next.js front end on an Express + Prisma API with JWT auth, image uploads and email notifications.",
    stack: ["Next.js", "TypeScript", "TanStack Query", "Zustand", "Zod", "Express", "Prisma", "JWT", "Cloudinary"],
    links: [
      { label: "Front-end repo", href: "https://github.com/imambahy/fe-event" },
      { label: "Back-end repo", href: "https://github.com/imambahy/be-event" },
    ],
  },
  {
    id: "nginepin",
    title: "Nginepin — Property Rental Platform",
    category: "Property Rental Web Application",
    period: "2025",
    context: "Purwadhika final project",
    role: "Full-stack developer",
    summary:
      "Property rental and booking platform with listing management, a booking flow and Midtrans payments. Front end deployed to Vercel, back end on a hosted Node/Express service.",
    stack: ["Next.js", "Express", "TypeScript", "Tailwind CSS", "Supabase", "PostgreSQL", "Firebase", "Midtrans"],
    links: [], // the demo's back end is offline and the repos are private
  },
  {
    id: "unicef",
    title: "UNICEF Indonesia — Donation Platform Rebuild",
    category: "Client Work / Donation Platform",
    period: "Jan 2026 – Present",
    context: "Notch Creative Agency",
    role: "Junior web developer, team of 4",
    summary:
      "Rebuilt UNICEF Indonesia's donation platform from a legacy PHP site into a NestJS + Prisma API, a React (Vite) CMS and a Next.js public site, live since October 2026. I integrated DOKU payments for one-off and recurring donations, built the CMS content editor and the payment channel configuration behind every donation form.",
    stack: ["NestJS", "Prisma", "PostgreSQL", "React (Vite)", "Next.js", "TypeScript", "TanStack Query", "DOKU"],
    links: [],
  },
  {
    id: "notch-website",
    title: "Notch — Company Website",
    category: "Agency Work / API & CMS",
    period: "Oct 2026 – Present",
    context: "Notch Creative Agency",
    role: "Junior web developer",
    summary:
      "Built most features of the Go API and React CMS behind Notch's company website: articles with a block editor, services, projects, careers, redirects and site settings, a WebP media pipeline with size variants, structured data for search on the Next.js site, and integration and security tests for the API.",
    stack: ["Go", "Gin", "sqlc", "PostgreSQL", "React (Vite)", "Next.js", "BlockNote"],
    links: [],
  },
  {
    id: "diva",
    title: "Diva — Bilingual Voice Assistant",
    category: "AI / Voice Assistant",
    period: "2026",
    context: "Personal project",
    role: "Developer",
    summary:
      "A macOS voice assistant with local speech-to-text, LLM function calling to control apps and Spotify, streamed voice replies and long-term memory.",
    stack: ["Python", "faster-whisper", "OpenAI API"],
    links: [{ label: "GitHub", href: "https://github.com/imambahy/Diva" }],
  },
];

// Single source of truth for portfolio projects (used by the Bekasi project map).
// Ordered chronologically — the map's dashed trail follows this order.

export type Landmark = "park" | "shophouse" | "office" | "stadium" | "housing" | "station";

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
  landmark: Landmark;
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
    landmark: "park",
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
    landmark: "shophouse",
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
      { label: "Visit site", href: "https://komorebi-zeta.vercel.app/" },
      { label: "GitHub", href: "https://github.com/imambahy/komorebi" },
    ],
    landmark: "office",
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
      { label: "Visit site", href: "https://fe-event-wine.vercel.app/" },
      { label: "Front-end repo", href: "https://github.com/imambahy/fe-event" },
      { label: "Back-end repo", href: "https://github.com/imambahy/be-event" },
    ],
    landmark: "stadium",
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
    links: [{ label: "Visit site", href: "https://final-project-fe-ebon.vercel.app/" }],
    landmark: "housing",
  },
  {
    id: "unicef",
    title: "UNICEF Indonesia — Website Redevelopment",
    category: "Client Work / Website Migration",
    period: "Jan 2026 – Present",
    context: "Notch Creative Agency",
    role: "Junior web developer",
    summary:
      "Migrating the UNICEF Indonesia official website from PHP to a JavaScript stack for better performance and scalability, while maintaining the existing infrastructure and refactoring legacy code with the team.",
    stack: ["Next.js", "TanStack Query", "TypeScript", "PHP (legacy)"],
    links: [],
    landmark: "station",
  },
];

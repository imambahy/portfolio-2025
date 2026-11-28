// Tech stack + software shown in the Tech Stack section.
// `uses` matches entries in each project's `stack` (src/data/projects.ts), so "used in"
// stays in sync with the projects; `note` covers work/tools that aren't a listed project (from the CV).
import type { IconType } from "react-icons";
import {
  SiCanva,
  SiCodeigniter,
  SiExpress,
  SiFigma,
  SiFirebase,
  SiFramer,
  SiGin,
  SiGit,
  SiGo,
  SiGooglecloud,
  SiJavascript,
  SiLaravel,
  SiMysql,
  SiNestjs,
  SiNextdotjs,
  SiNodedotjs,
  SiPhp,
  SiPostgresql,
  SiPrisma,
  SiPython,
  SiReact,
  SiSupabase,
  SiTailwindcss,
  SiTrello,
  SiTypescript,
  SiVercel,
  SiVite,
  SiVuedotjs,
  SiAdobephotoshop,
  SiAdobeillustrator,
  SiAdobepremierepro,
} from "react-icons/si";
import { VscDatabase, VscVscode } from "react-icons/vsc";
import { projects, type Project } from "./projects";

export type TechGroup = "Language" | "Frontend" | "Backend" | "Database" | "Cloud" | "Software";

export type Tech = {
  id: string;
  name: string;
  group: TechGroup;
  Icon: IconType;
  uses?: string[];
  note?: string;
};

export const stack: Tech[] = [
  { id: "javascript", name: "JavaScript", group: "Language", Icon: SiJavascript, uses: ["Node.js", "Express", "Ajax", "Next.js"] },
  { id: "typescript", name: "TypeScript", group: "Language", Icon: SiTypescript, uses: ["TypeScript"] },
  { id: "go", name: "Go", group: "Language", Icon: SiGo, uses: ["Go"] },
  { id: "python", name: "Python", group: "Language", Icon: SiPython, uses: ["Python"] },
  { id: "php", name: "PHP", group: "Language", Icon: SiPhp, uses: ["PHP"] },
  { id: "react", name: "React", group: "Frontend", Icon: SiReact, uses: ["Next.js", "React (Vite)"] },
  { id: "nextjs", name: "Next.js", group: "Frontend", Icon: SiNextdotjs, uses: ["Next.js"] },
  { id: "vite", name: "Vite", group: "Frontend", Icon: SiVite, uses: ["React (Vite)"] },
  { id: "vue", name: "Vue.js", group: "Frontend", Icon: SiVuedotjs, note: "Truck-tracking dashboard at PT Artha Puncak (2025)." },
  { id: "tailwind", name: "Tailwind CSS", group: "Frontend", Icon: SiTailwindcss, uses: ["Tailwind CSS"] },
  { id: "framer", name: "Framer Motion", group: "Frontend", Icon: SiFramer, uses: ["Framer Motion"] },
  { id: "nodejs", name: "Node.js", group: "Backend", Icon: SiNodedotjs, uses: ["Node.js", "Express", "NestJS"] },
  { id: "nestjs", name: "NestJS", group: "Backend", Icon: SiNestjs, uses: ["NestJS"], note: "Also an internal ERP at Notch (2026)." },
  { id: "express", name: "Express", group: "Backend", Icon: SiExpress, uses: ["Express"] },
  { id: "gin", name: "Gin", group: "Backend", Icon: SiGin, uses: ["Gin"] },
  { id: "sqlc", name: "sqlc", group: "Backend", Icon: VscDatabase, uses: ["sqlc"] },
  { id: "laravel", name: "Laravel", group: "Backend", Icon: SiLaravel, uses: ["Laravel"], note: "Also learned during the PT Hexaon internship (2018)." },
  { id: "codeigniter", name: "CodeIgniter", group: "Backend", Icon: SiCodeigniter, note: "PT Hexaon internship (2018) and the truck-tracking dashboard at PT Artha Puncak (2025)." },
  { id: "prisma", name: "Prisma", group: "Backend", Icon: SiPrisma, uses: ["Prisma"] },
  { id: "mysql", name: "MySQL", group: "Database", Icon: SiMysql, uses: ["MySQL"] },
  { id: "postgresql", name: "PostgreSQL", group: "Database", Icon: SiPostgresql, uses: ["PostgreSQL"], note: "Also used at PT Artha Puncak (2025)." },
  { id: "supabase", name: "Supabase", group: "Database", Icon: SiSupabase, uses: ["Supabase"] },
  { id: "firebase", name: "Firebase", group: "Database", Icon: SiFirebase, uses: ["Firebase"] },
  { id: "gcloud", name: "Google Cloud", group: "Cloud", Icon: SiGooglecloud, uses: ["Google Cloud Run", "Cloud Storage"] },
  { id: "vercel", name: "Vercel", group: "Cloud", Icon: SiVercel, note: "Deploys for Komorebi, Eventify and Nginepin." },
  { id: "git", name: "Git & GitHub", group: "Software", Icon: SiGit, note: "Version control on every project." },
  { id: "vscode", name: "VS Code", group: "Software", Icon: VscVscode, note: "Daily editor." },
  { id: "figma", name: "Figma", group: "Software", Icon: SiFigma, note: "UI design, wireframes and prototypes." },
  { id: "trello", name: "Trello", group: "Software", Icon: SiTrello, note: "Project and time management at PT Artha Puncak (2025)." },
  { id: "canva", name: "Canva", group: "Software", Icon: SiCanva, note: "Quick graphics and presentations." },
  { id: "photoshop", name: "Photoshop", group: "Software", Icon: SiAdobephotoshop, note: "Image editing." },
  { id: "illustrator", name: "Illustrator", group: "Software", Icon: SiAdobeillustrator, note: "Vector graphics." },
  { id: "premiere", name: "Premiere Pro", group: "Software", Icon: SiAdobepremierepro, note: "Video editing." },
];

/** Projects (with their 1-based trail number) whose stack includes this tech. */
export function projectsUsing(tech: Tech): { project: Project; number: number }[] {
  return projects
    .map((project, i) => ({ project, number: i + 1 }))
    .filter(({ project }) => project.stack.some((s) => tech.uses?.includes(s)));
}

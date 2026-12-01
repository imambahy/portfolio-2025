import { projects, type Project } from "@/data/projects";
import { education, type EducationStop } from "@/data/education";

// The career as records, in chronological order: each study and project is one record.

export type Station =
  | { kind: "study"; id: string; data: EducationStop }
  | { kind: "work"; id: string; no: number; data: Project };

// chronological: study and work interleaved by when they started
const ORDER = ["gunadarma", "bangkit", "smile", "certifications", "kicksolution", "purwadhika", "komorebi", "eventify", "nginepin", "unicef", "notch-website", "diva"];

export const STATIONS: Station[] = ORDER.map((id) => {
  const e = education.find((x) => x.id === id);
  if (e) return { kind: "study" as const, id, data: e };
  const i = projects.findIndex((p) => p.id === id);
  return { kind: "work" as const, id, no: i + 1, data: projects[i] };
});
